import { useContext, useEffect, useState } from "react"
import { defaultGameScore, send, type gameState } from "../Util/gameStateMachine"
import { useLocalStorage } from "../hooks/useLocalStorage"
import Select, { type dataFormat } from "../components/Select"
import { userContext } from "../providers/UserProvider"
import { updateElo, winProbability } from "../Util/elo"
import Modal from "../components/Modal"


export default function Game() {
    const [gameState, setGameState] = useLocalStorage<gameState>("gamestate", {
        state: "idle",
        context: {p1: null, p2: null, bestOf: 0, ...defaultGameScore}
    })

    const uc = useContext(userContext)
    const players = Object.values(uc.users).map((u, i) => (
        {id: i, name: u.name, data: u.id}
    ))
    const bestOfArr = [{id: 3 , name: "3"}, {id: 5, name: "5"}, {id: 7, name: "7"}]
    const [p1, setP1] = useState<dataFormat|null>(null)
    const [p2, setP2] = useState<dataFormat|null>(null)
    const [bestOf, setBestOf] = useState<dataFormat|null>(null)
    const [hasUpdated, setHasUpdated] = useLocalStorage("hasUpdated",false)
    const [eloChange, setEloChange] = useLocalStorage("eloData", {winner: 0, loser: 0})
    const [openModal, setOpenModal] = useLocalStorage("modalOpen", false)

    const winChanes = (() => {
        if(!p1 || !p2) return null
        return winProbability(uc.users[p1.data!].elo, uc.users[p2.data!].elo)
    })()

    useEffect(() => {
        if(gameState.state == "completed" && !hasUpdated){
            const wonUser = uc.users[gameState.context.winnerId]
            const lostUser = uc.users[gameState.context.loserId]

            const newElo = updateElo(wonUser.elo, lostUser.elo)

            uc.updateUser(gameState.context.winnerId, {
                gamesPlayed: wonUser.gamesPlayed + 1,
                wins: wonUser.wins + 1,
                elo: newElo.winner
            })

            uc.updateUser(gameState.context.loserId, {
                gamesPlayed: lostUser.gamesPlayed + 1,
                losses: lostUser.losses + 1,
                elo: newElo.loser
            })

            uc.games.push({
                id: crypto.randomUUID(),
                winnerId: wonUser.id,
                winnerEloChange: newElo.winnerDelta,
                loserId: lostUser.id,
                loserEloChnage: newElo.loserDelta
            })
            uc.setGames([...uc.games])
            setEloChange({winner: newElo.winnerDelta, loser: newElo.loserDelta})
            setHasUpdated(true)
        }
        if(gameState.state == "gameEnd"){
            setOpenModal(true)
        }

    }, [gameState.state])

    return (
        <div className="w-full flex flex-col items-center justify-center mt-5 gap-5">
            {/*Idle*/}
            {gameState.state == "idle" ? 
                <div className="bg-panel1 w-[90%] outline-1 outline-border
                    rounded-xl text-title p-5 flex flex-col gap-4 max-w-[600px]">
                    <h1 className="font-medium">Select Players</h1>
                    <div className="flex flex-col gap-2">
                        {winChanes ? 
                            <div className="flex justify-between text-xs text-subtext1">
                                <p>
                                    {uc.users[p1!.data!].name} win chance {Math.round(winChanes.pA*100)}%
                                </p>
                                <p>
                                    {uc.users[p2!.data!].name} win chance {Math.round(winChanes.pB*100)}%
                                </p>
                            </div>
                        : null}
                        <div className="flex gap-4 w-full">
                            <Select 
                                items={!p2 ? players : players.filter(p => p.id != p2.id)} 
                                selectedItem={p1} 
                                setSelectedItem={(id) => setP1(players.find(p => p.id == id)!)}
                                defaultText="Select Player"
                                showIcon={true}
                                divStyles="w-full"
                            />
                            <p>VS</p>
                            <Select 
                                items={!p1 ? players : players.filter(p => p.id != p1.id)}
                                selectedItem={p2} 
                                setSelectedItem={(id) => setP2(players.find(p => p.id == id)!)}
                                defaultText="Select Player"
                                showIcon={true}
                                divStyles="w-full"
                            />
                        </div>
                    </div>
                    <Select 
                        items={bestOfArr}
                        selectedItem={bestOf} 
                        setSelectedItem={(id) => setBestOf(bestOfArr.find(p => p.id == id)!)}
                        defaultText="Best Of..."
                        showIcon={true}
                        divStyles="w-full"
                    />
                    <button className="bg-highlight rounded-xl text-btn-text p-1
                        text-sm font-medium hover:cursor-pointer"
                        onClick={() => {
                            if(!p1 || !p2){
                                alert("Select players first")
                                return
                            }
                            setGameState(send({
                                name: "start", 
                                bestOf: bestOf?.id!, 
                                p1: uc.users[p1.data!],
                                p2: uc.users[p2.data!]
                            }, gameState))
                        }}>
                        Start
                    </button>
                </div>
            : null}
            {/*Serve Screen*/}
             {gameState.state == "chooseServe" ? 
                <div className="bg-panel1 w-[90%] outline-1 outline-border
                    rounded-xl text-title p-5 flex flex-col items-center gap-4 max-w-[600px]">
                    <h1 className="font-medium">Choose Who Serves First</h1>
                    <div className="flex gap-5 w-full">
                        <button className="bg-panel2 border border-border2 hover:cursor-pointer w-full rounded-xl h-40 text-subtext2 hover:border-highlight transition-colors duration-300 ease-in-out text-3xl"
                            onClick={() => {
                                setGameState(send({name: "setStartingServe", isP1Serve: true}, gameState))
                            }}>
                            {gameState.context.p1?.name}
                        </button>
                        <button className="bg-panel2 border border-border2 hover:cursor-pointer w-full rounded-xl h-40 text-subtext2 hover:border-highlight transition-colors duration-300 ease-in-out text-3xl"
                            onClick={() => {
                                setGameState(send({name: "setStartingServe", isP1Serve: false}, gameState))
                            }}>
                            {gameState.context.p2?.name}
                        </button>
                    </div>
                </div>
            : null}
            {/*Play*/}
            {gameState.state == "normalPlay" || gameState.state == "duecePlay" || gameState.state == "gameEnd"
            || gameState.state == "deucePlayP1Advantage" || gameState.state == "deucePlayP2Advantage" ? 
             <div className="bg-panel1 w-[90%] outline-1 outline-border
                    rounded-xl text-title p-5 flex flex-col gap-4 max-w-[600px]">
                    {gameState.state == "duecePlay" || gameState.state == "deucePlayP1Advantage" || gameState.state == "deucePlayP2Advantage" ? 
                        <div className="w-full flex justify-center items-center h-8 bg-highlight rounded-2xl">
                            <p className="text-btn-text">
                                Deuce Play
                            </p>
                        </div>
                    : null}
                    <div className="flex w-full justify-center gap-5">
                        <div className="flex bg-panel2 p-2 w-full rounded-2xl outline-1 outline-border2 flex-col justify-center items-center">
                            <p className="text-subtext2 text-sm">Match Score</p>
                            <p className="text-lg font-medium">{gameState.context.p1MatchScore}:{gameState.context.p2MatchScore}</p>
                        </div>
                        <div className="flex bg-panel2 p-2 w-full rounded-2xl outline-1 outline-border2 flex-col justify-center items-center">
                            <p className="text-subtext2 text-sm">Serve</p>
                            <p className="text-lg font-medium">
                                {gameState.context.isP1Serve ? 
                                `${gameState.context.p1?.name}` : 
                                `${gameState.context.p2?.name}`
                            }
                            </p>
                        </div>
                        <div className="flex w-full bg-panel2 p-2 rounded-2xl outline-1 outline-border2 flex-col justify-center items-center">
                            <p className="text-subtext2 text-sm">Best Of</p>
                            <p className="text-lg font-medium">
                                {gameState.context.bestOf}
                            </p>
                        </div>
                    </div>
                    <hr className="outline-border border-subtext3"/>
                    <div className="flex w-full gap-5">
                        <div className="w-full flex flex-col gap-3 items-center">
                            <p>{gameState.context.p1?.name} 
                                {gameState.state == "deucePlayP1Advantage" ?
                                    <span className="text-highlight">
                                        &nbsp; (Advantage)
                                    </span> : null
                                }
                            </p>
                            <p className="bg-highlight w-full rounded-xl h-50 flex justify-center items-center 
                                text-7xl text-btn-text">
                                {gameState.context.p1GameScore}
                            </p>
                            <button className="bg-highlight hover:cursor-pointer w-full rounded-xl h-20 text-btn-text text-3xl"
                                onClick={() => {
                                    setGameState(send({name: "p1GamePoint"}, gameState))
                                }}>
                                + 
                            </button>
                        </div>
                        <div className="w-full flex flex-col gap-3 items-center">
                            <p>{gameState.context.p2?.name} 
                                {gameState.state == "deucePlayP2Advantage" ?
                                    <span className="text-highlight">
                                        &nbsp; (Advantage)
                                    </span> : null
                                }
                            </p>
                            <p className="bg-highlight w-full rounded-xl h-50 flex justify-center items-center 
                                text-7xl text-btn-text">
                                {gameState.context.p2GameScore}
                            </p>
                            <button className="bg-highlight hover:cursor-pointer w-full rounded-xl h-20 text-btn-text text-3xl"
                                onClick={() => {
                                    setGameState(send({name: "p2GamePoint"}, gameState))
                                }}>
                                + 
                            </button>
                        </div>
                    </div>
                </div>
            : null}
            {/*Win Screen*/}
            {gameState.state == "completed" ?
                <div className="w-full flex flex-col items-center gap-4">
                    <div className="bg-panel1 w-[90%] outline-1 outline-border
                        rounded-xl text-title p-5 flex flex-col gap-4 max-w-[600px]">
                        <div className="flex flex-col gap-2 items-center">
                            <h1 className="font-medium">
                                Winner
                            </h1>
                            <h1 className="font-bold text-4xl text-highlight">
                                {uc.users[gameState.context.winnerId].name}
                            </h1>
                        </div>
                    </div> 
                    <div className="bg-panel1 w-[90%] outline-1 outline-border
                        rounded-xl text-title p-5 flex flex-col gap-4 max-w-[600px]">
                        <div className="flex flex-col gap-3 items-center">
                            <h1 className="font-medium">
                                {uc.users[gameState.context.winnerId].name}'s Stats
                            </h1>
                            <div className="grid grid-cols-2 gap-2 text-subtext2 text-sm gap-x-10">
                                <div className="flex justify-between gap-4">
                                    <p>
                                        Rating:
                                    </p>
                                    <div className="flex items-center gap-2">
                                        <p>
                                            {uc.users[gameState.context.winnerId].elo}
                                        </p>
                                        <p className="text-xs text-green-500">
                                            +{Math.round(eloChange.winner)}
                                        </p>
                                    </div>
                                </div> 
                                <div className="flex justify-between gap-4">
                                    <p>
                                        Games Played:
                                    </p>
                                    <p>
                                        {uc.users[gameState.context.winnerId].gamesPlayed}
                                    </p>
                                </div>
                                <div className="flex justify-between gap-4">
                                    <p>
                                        Wins:
                                    </p>
                                    <p>
                                        {uc.users[gameState.context.winnerId].wins}
                                    </p>
                                </div>
                                <div className="flex justify-between gap-4">
                                    <p>
                                        Losses:
                                    </p>
                                    <p>
                                        {uc.users[gameState.context.winnerId].losses}
                                    </p>
                                </div>
                            </div>
                        </div>
                    </div> 
                      <div className="bg-panel1 w-[90%] outline-1 outline-border
                        rounded-xl text-title p-5 flex flex-col gap-4 max-w-[600px]">
                        <div className="flex flex-col gap-3 items-center">
                            <h1 className="font-medium">
                                {uc.users[gameState.context.loserId].name}'s Stats
                            </h1>
                            <div className="grid grid-cols-2 gap-2 text-subtext2 text-sm gap-x-10">
                                <div className="flex justify-between gap-4">
                                    <p>
                                        Rating:
                                    </p>
                                    <div className="flex items-center gap-2">
                                        <p>
                                            {uc.users[gameState.context.loserId].elo}
                                        </p>
                                        <p className="text-xs text-red-500">
                                            -{Math.round(eloChange.winner)}
                                        </p>
                                    </div>
                                </div>
                                <div className="flex justify-between gap-4">
                                    <p>
                                        Games Played:
                                    </p>
                                    <p>
                                        {uc.users[gameState.context.loserId].gamesPlayed}
                                    </p>
                                </div>
                                <div className="flex justify-between gap-4">
                                    <p>
                                        Wins:
                                    </p>
                                    <p>
                                        {uc.users[gameState.context.loserId].wins}
                                    </p>
                                </div>
                                <div className="flex justify-between gap-4">
                                    <p>
                                        Losses:
                                    </p>
                                    <p>
                                        {uc.users[gameState.context.loserId].losses}
                                    </p>
                                </div>
                            </div>
                        </div>
                    </div> 
                    <button className="w-[90%] max-w-[600px] bg-panel2 p-1 rounded-xl outline-1 outline-border2 text-subtext2 hover:cursor-pointer"
                        onClick={() => {
                            setHasUpdated(false)
                            setGameState(send({name: "finish"}, gameState))
                        }}>
                        Done
                    </button>
                </div>
                : null}
            {/*Game win Modal*/}

            <Modal open={openModal} onClose={() => {
                setOpenModal(false)
                setGameState(send({
                            name: "finish",
                        }, gameState))
            }}>
                <div className="bg-panel1 w-[90%] outline-1 outline-border
                    rounded-xl text-title p-5 flex flex-col items-center gap-4 max-w-[600px]"
                        onClick={e => e.stopPropagation()}>
                    <h1 className="font-medium">Round Over, Switch Sides</h1>
                    <div className="flex w-full gap-5">
                        <div className="flex bg-panel2 p-2 w-full rounded-2xl outline-1 outline-border2 flex-col justify-center items-center">
                            <p className="text-subtext2 text-sm">Serve</p>
                            <p className="text-lg font-medium">
                                {gameState.context.isP1Serve ? 
                                `${gameState.context.p1?.name}` : 
                                `${gameState.context.p2?.name}`
                            }
                            </p>
                        </div>
                        <div className="flex bg-panel2 p-2 w-full rounded-2xl outline-1 outline-border2 flex-col justify-center items-center
                            py-5">
                            <p className="text-subtext2 text-sm">Match Score</p>
                            <p className="text-lg font-medium">{gameState.context.p1MatchScore}:{gameState.context.p2MatchScore}</p>
                        </div>
                    </div>
                      <button className="bg-highlight rounded-xl text-btn-text p-1
                        text-sm font-medium hover:cursor-pointer w-full h-15"
                        onClick={() => {
                            setGameState(send({
                                name: "finish",
                            }, gameState))
                            setOpenModal(false)
                        }}>
                        Next Round
                    </button>
                </div>
            </Modal>
        </div>
    )
}
