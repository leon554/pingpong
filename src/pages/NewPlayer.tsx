import { useContext, useState } from "react"
import { userContext } from "../providers/UserProvider"


export default function NewPlayer() {
    const [name, setName] = useState("")

    const uc = useContext(userContext)

    return (
        <div className="w-full h-full  flex flex-col items-center gap-5 justify-center mt-5 mb-10">
            <div className="bg-panel1 w-[90%] max-w-[600px] p-5
                rounded-sm outline-1 outline-border text-title">
                <h1 className="font-medium">Create New Player</h1>
                <div className="flex mt-3 justify-between gap-4">
                    <input type="text" className="bg-panel2 rounded-sm
                    outline-border2 outline-1 p-1 px-1.5 text-neutral-300
                    text-xs h-7 w-full"
                    placeholder="Enter Player Name..."
                    value={name}
                    onChange={e => setName(e.target.value)}/>
                    <button className="bg-highlight text-sm text-neutral-800
                    h-7 px-3 rounded-sm hover:cursor-pointer"
                    onClick={() => {
                        uc.addUser(name.slice(0,1).toUpperCase() + name.slice(1))
                        setName("")
                    }}>
                        Add
                    </button>
                </div>
            </div>
            <div className="bg-panel1 w-[90%] max-w-[600px] p-5
                rounded-sm outline-1 outline-border text-title">
                <h1 className="font-medium">Existing Players</h1>
                <div className="flex flex-col mt-3 justify-between gap-3">
                    {Object.values(uc.users).map(u => {
                        return(
                            <div key={u.id} className="
                                outline-1 w-full p-1 px-2 outline-border2
                                rounded-sm bg-panel2 flex items-center justify-between gap-4">
                                <div className="flex flex-col  gap-0.5">
                                    <p className="text-sm font-medium text-subtext1">
                                        {u.name.slice(0,1).toUpperCase()}{u.name.slice(1)}
                                    </p>
                                    <p className="text-xs text-subtext2">
                                        Win Rate {isNaN(Math.round(u.wins/(u.wins + u.losses)*100)) ? 0 :
                                        Math.round(u.wins/(u.wins + u.losses)*100)}%
                                    </p>
                                </div>
                                <button className="text-xs bg-panel2 text-red-500 px-3 py-1
                                    rounded-sm outline-1 outline-red-500 hover:cursor-pointer"
                                    onClick={() => uc.deleteUser(u.id)}>
                                    Delete
                                </button>
                            </div>
                        )
                    })}
                </div>
            </div>
        </div>
    )
}
