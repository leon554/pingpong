import type { User } from "../providers/UserProvider";

export type gameContext = {
    p1: User | null
    p2: User | null

    bestOf: number
    currentRound: number

    p1MatchScore: number
    p2MatchScore: number

    p1GameScore: number
    p2GameScore: number 

    winnerId: string
    loserId: string

    isP1Serve: boolean | null
    currentPServeAmt: number
};
export const defaultGameScore = {
    currentRound: 0,

    p1GameScore: 0,
    p1MatchScore: 0,
    p2GameScore: 0,
    p2MatchScore: 0,

    winnerId: "" ,
    loserId: "" ,

    isP1Serve: null,
    currentPServeAmt: 0
}

export type gameState =
  | { state: "idle";    context: gameContext }
  | { state: "chooseServe", context: gameContext}
  | { state: "gameEnd", context: gameContext}
  | { state: "normalPlay"; context: gameContext }
  | { state: "duecePlay"; context: gameContext }
  | { state: "deucePlayP1Advantage"; context: gameContext }
  | { state: "deucePlayP2Advantage"; context: gameContext }
  | { state: "completed";  context: gameContext };

export type gameEvent =
  | { name: "start", p1: User,p2: User, bestOf: number}
  | { name: "p1GamePoint"}
  | { name: "p2GamePoint"}
  | { name: "setStartingServe", isP1Serve: boolean}
  | { name: "finish"}

function setContext(this: gameContext, context: Partial<gameContext>) {
  return { ...this, ...context };
}
type SetCTX = (contex: Partial<gameContext>) => gameContext
export type EventByName<N extends gameEvent["name"]> =
  Extract<gameEvent, { name: N }>;

export function send(event: gameEvent,currentState: gameState): gameState{
  
  const setCtx = setContext.bind(currentState.context);

    switch (currentState.state) {
        case "idle": {
            if (event.name === "start") {
                return IDLE_Start(event, currentState, setCtx)
            }
            return currentState;
        }
        case "chooseServe": {
            if(event.name == "setStartingServe"){
                return CHOOSESERVE_SetStartingServe(event, currentState, setCtx)
            }
            return currentState
        }
        case "gameEnd" : {
            if(event.name == "finish"){
                return GAMEEND_Finishevent(event, currentState, setCtx)
            }
            return currentState
        }
        case "normalPlay": {
            if(event.name == "p1GamePoint"){
                return PLAYING_P1GamePoint(event, currentState, setCtx)
            }
            if(event.name == "p2GamePoint"){
                return PLAYING_P2GamePoint(event, currentState, setCtx)
            }
            return currentState
        }
        case "duecePlay": {
            if(event.name == "p1GamePoint"){
                return DEUCEPLAY_P1GamePoint(event, currentState, setCtx)
            }
            if(event.name == "p2GamePoint"){
                return DEUCEPLAY_P2GamePoint(event, currentState, setCtx)
            }
            return currentState
        }
        case "deucePlayP1Advantage": {
            if(event.name == "p1GamePoint"){
                return DEUCE_P1_ADVANTAGE_P1GamePoint(event, currentState, setCtx)
            }
            if(event.name == "p2GamePoint"){
                return DEUCE_P1_ADVANTAGE_P2GamePoint(event, currentState, setCtx)
            }
            return currentState
        }
        case "deucePlayP2Advantage": {
            if(event.name == "p1GamePoint"){
               return DEUCE_P2_ADVANTAGE_P1GamePoint(event, currentState, setCtx)
            }
            if(event.name == "p2GamePoint"){
                return DEUCE_P2_ADVANTAGE_P2GamePoint(event, currentState, setCtx)
            }
            return currentState
        }
        case "completed": {
            if(event.name == "finish"){
                return COMPLETED_Finishevent(event, currentState, setCtx)
            }
            return currentState
        }

    }
}


function IDLE_Start(event: EventByName<"start">, _: gameState, setCtx: SetCTX): gameState{
    return {
        state: "chooseServe",
        context: setCtx({
            p1: event.p1,
            p2: event.p2,
            bestOf: event.bestOf,
           ...defaultGameScore
        })
    }
}

function CHOOSESERVE_SetStartingServe(event: EventByName<"setStartingServe">, _: gameState, setCtx: SetCTX): gameState{
    return {
        state: "normalPlay",
        context: setCtx({isP1Serve: event.isP1Serve})
    }
}

function updateServeTurn(ctx: gameContext, whosTurn?: "p1" | "p2"): gameContext{
    
    if(whosTurn == "p1"){
        return {...ctx, currentPServeAmt: 0, isP1Serve: true}
    }
    if(whosTurn == "p2"){
        return {...ctx, currentPServeAmt: 0, isP1Serve: false}
    }
    
    if(ctx.currentPServeAmt >= 1){
        return {...ctx, currentPServeAmt: 0, isP1Serve: !ctx.isP1Serve}
    }else{
        return {...ctx, currentPServeAmt: ctx.currentPServeAmt + 1}
    }
}

function PLAYING_P1GamePoint(_: EventByName<"p1GamePoint">, currentState: gameState, setCtx: SetCTX): gameState{
    let ctx = currentState.context

    if(ctx.p1GameScore == 9 && ctx.p2GameScore == 10){
        //P1 scores point and enters into deuce play
        return {
            state: "duecePlay",
            context: setCtx({...updateServeTurn(ctx), p1GameScore: ctx.p1GameScore + 1})
        }
    }else if(ctx.p1GameScore == 10 && ctx.p1MatchScore + 1 < ctx.bestOf/2){
        //p1 wins game but not match
        return {
            state: "gameEnd",
            context: setCtx({
                ...updateServeTurn(ctx, "p1"),
                p1GameScore: 0,
                p2GameScore: 0,
                p1MatchScore: ctx.p1MatchScore + 1,
                currentRound: ctx.currentRound + 1
            })
        }
    }else if(ctx.p1GameScore == 10 && ctx.p1MatchScore + 1 > ctx.bestOf/2){
        //p1 wins game and mathc
        return {
            state: "completed",
            context: setCtx({
                p1MatchScore: ctx.p1MatchScore + 1,
                winnerId: ctx.p1!.id,
                loserId: ctx.p2!.id,
                currentRound: ctx.currentRound + 1
            })
        }
    }
    else{
        //p1 scores point
        return {
            state: "normalPlay",
            context: setCtx({...updateServeTurn(ctx), p1GameScore: ctx.p1GameScore + 1})
        }
    }
}

function PLAYING_P2GamePoint(_: EventByName<"p2GamePoint">, currentState: gameState, setCtx: SetCTX): gameState{
    let ctx = currentState.context

    if(ctx.p1GameScore == 10 && ctx.p2GameScore == 9){
        //P2 scores point and enters into deuce play
        return {
            state: "duecePlay",
            context: setCtx({...updateServeTurn(ctx), p2GameScore: ctx.p2GameScore + 1})
        }
    }else if(ctx.p2GameScore == 10 && ctx.p2MatchScore + 1 < ctx.bestOf/2){
        //p2 wins game but not match
        return {
            state: "gameEnd",
            context: setCtx({
                ...updateServeTurn(ctx, "p2"),
                p2GameScore: 0,
                p1GameScore: 0,
                p2MatchScore: ctx.p2MatchScore + 1,
                currentRound: ctx.currentRound + 1
            })
        }
    }else if(ctx.p2GameScore == 10 && ctx.p2MatchScore + 1 > ctx.bestOf/2){
        //p2 wins game and mathc
        return {
            state: "completed",
            context: setCtx({
                p2MatchScore: ctx.p2MatchScore + 1,
                winnerId: ctx.p2!.id,
                loserId: ctx.p1!.id,
                currentRound: ctx.currentRound + 1
            })
        }
    }
    else{
        //p2 scores point
        return {
            state: "normalPlay",
            context: setCtx({...updateServeTurn(ctx), p2GameScore: ctx.p2GameScore + 1})
        }
    }
}

function DEUCEPLAY_P1GamePoint(_: EventByName<"p1GamePoint">, currentState: gameState, setCtx: SetCTX): gameState{
    let ctx = currentState.context

    return {
        state: "deucePlayP1Advantage",
        context: setCtx({...updateServeTurn(ctx), p1GameScore: ctx.p1GameScore + 1})
    }
}

function DEUCEPLAY_P2GamePoint(_: EventByName<"p2GamePoint">, currentState: gameState, setCtx: SetCTX): gameState{
    let ctx = currentState.context

    return {
        state: "deucePlayP2Advantage",
        context: setCtx({...updateServeTurn(ctx), p2GameScore: ctx.p2GameScore + 1})
    }
}

function DEUCE_P1_ADVANTAGE_P1GamePoint(_: EventByName<"p1GamePoint">, currentState: gameState, setCtx: SetCTX): gameState{
    let ctx = currentState.context


    if(ctx.p1MatchScore + 1 < ctx.bestOf/2){
        //p1 wins match
        return {
            state: "gameEnd",
            context: setCtx({
                ...updateServeTurn(ctx, "p1"),
                p1GameScore: 0,
                p2GameScore: 0,
                p1MatchScore: ctx.p1MatchScore + 1,
                currentRound: ctx.currentRound + 1
            })
        }
    }else{
        //p1 wins game and mathc
        return {
            state: "completed",
            context: setCtx({
                p1MatchScore: ctx.p1MatchScore + 1,
                winnerId: ctx.p1!.id,
                loserId: ctx.p2!.id
            })
        }
    }
}

function DEUCE_P1_ADVANTAGE_P2GamePoint(_: EventByName<"p2GamePoint">, currentState: gameState, setCtx: SetCTX): gameState{
    let ctx = currentState.context

    return {
        state: "duecePlay",
        context: setCtx({...updateServeTurn(ctx), p2GameScore: ctx.p2GameScore + 1})
    }
}

function DEUCE_P2_ADVANTAGE_P1GamePoint(_: EventByName<"p1GamePoint">, currentState: gameState, setCtx: SetCTX): gameState{
    let ctx = currentState.context

    return {
        state: "duecePlay",
        context: setCtx({...updateServeTurn(ctx), p1GameScore: ctx.p1GameScore + 1})
    }
}

function DEUCE_P2_ADVANTAGE_P2GamePoint(_: EventByName<"p2GamePoint">, currentState: gameState, setCtx: SetCTX): gameState{
    let ctx = currentState.context

    if(ctx.p1MatchScore+ 1 < ctx.bestOf/2){
        //p2 wins  match
        return {
            state: "gameEnd",
            context: setCtx({
                ...updateServeTurn(ctx, "p2"),
                p1GameScore: 0,
                p2GameScore: 0,
                p2MatchScore: ctx.p2MatchScore + 1,
                currentRound: ctx.currentRound + 1
            })
        }
    }else{
        //p2 wins game and mathc
        return {
            state: "completed",
            context: setCtx({
                p2MatchScore: ctx.p2MatchScore + 1,
                winnerId: ctx.p2!.id,
                loserId: ctx.p1!.id
            })
        }
    }
}

function COMPLETED_Finishevent(_: EventByName<"finish">, __: gameState, setCtx: SetCTX): gameState{

    return {
        state: "idle",
        context: setCtx({
            ...defaultGameScore
        })
    }
}

function GAMEEND_Finishevent(_: EventByName<"finish">,  currentState: gameState, __: SetCTX): gameState{

    return {
        state: "normalPlay",
        context: currentState.context
    }
}