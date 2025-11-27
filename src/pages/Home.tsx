import { useContext } from "react"
import { userContext } from "../providers/UserProvider"

export default function Home() {

    const uc = useContext(userContext)

    return (
        <div className="mt-5 w-full flex justify-center items-center gap-5 flex-col mb-5">
            <div className="bg-panel1 w-[90%] max-w-[600px] p-5
                rounded-xl outline-1 outline-border text-title">
                <h1 className="font-medium">Ratings</h1>
                <div className="flex flex-col mt-3  gap-3 max-h-55 overflow-y-scroll no-scrollbar rounded-xl">
                    {Object.values(uc.users).sort((a,b) => b.elo - a.elo).map((u, i) => {
                        return(
                            <div key={u.id} className="
                                border w-full p-2 px-2 border-border2
                                rounded-xl bg-panel2 flex items-center justify-between gap-4">
                                <div className="flex flex-col  gap-1.5">
                                    <p className="font-medium text-subtext1">
                                        {i == 0 ? "🥇" : i == 1 ? "🥈" : i == 2 ? "🥉" : ""} {u.name}
                                    </p>
                                    <p className="text-xs text-subtext3">
                                        Win Rate {isNaN(Math.round(u.wins/(u.wins + u.losses)*100)) ? 0 :
                                        Math.round(u.wins/(u.wins + u.losses)*100)}%, Games Played: {u.gamesPlayed}
                                    </p>
                                </div>
                               <p className="text-subtext1 ">
                                    🎖️ {u.elo}
                               </p>
                            </div>
                        )
                    })}
                </div>
            </div>
            <div className="bg-panel1 w-[90%] max-w-[600px] p-5
                rounded-xl outline-1 outline-border text-title">
                <h1 className="font-medium">Game History</h1>
                <div className="flex flex-col mt-3 justify-between gap-3 max-h-50 overflow-y-scroll no-scrollbar">
                    {[...uc.games].reverse().map((g, ) => {
                        return(
                            <div key={g.id} className="
                                border w-full p-2 px-2 border-border2
                                rounded-xl bg-panel2 flex items-center justify-between gap-4">
                                <div className="flex items-center gap-3">
                                    <p className="font-medium text-subtext1">
                                        🏆 {uc.users[g.winnerId].name} <span className="text-sm text-green-500">+{Math.round(g.winnerEloChange)}</span>
                                    </p>
                                    <p className="text-xs text-subtext3">
                                        {uc.users[g.loserId].name} <span className="text-red-500">{Math.round(g.loserEloChnage)}</span>
                                    </p>
                                </div>
                            </div>
                        )
                    })}
                </div>
            </div>
        </div>
    )
}
