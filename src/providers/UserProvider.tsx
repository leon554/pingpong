import { createContext} from "react"
import { useLocalStorage } from "../hooks/useLocalStorage"


export type User = {
    id: string
    elo: number
    name: string
    gamesPlayed: number
    wins: number
    losses: number
}
export type Game = {
    id: string,
    winnerId: string
    loserId: string
    winnerEloChange: number
    loserEloChnage: number
}

const defaultUser: User = {
    id: "",
    elo: 400,
    name: "",
    gamesPlayed: 0,
    wins: 0,
    losses: 0
}

type UserData = {
    users: Record<string, User>
    games: Game[],
    setGames: (games: Game[]) => void
    addUser: (name: string) => void
    deleteUser: (id: string) => void
    updateUser: (id: string, user: Partial<User>) => void
}

const defaultValues: UserData = {
    users: {},
    games: [],
    setGames: () => null,
    addUser: () => null,
    deleteUser: () => null,
    updateUser: () => null
}

export const userContext = createContext<UserData>(defaultValues)


interface Props{
    children: React.ReactNode;
}

export default function UserProvider(props: Props) {

    const [users, setUsers] = useLocalStorage<Record<string, User>>("users", {})
    const [games, setGames] = useLocalStorage<Game[]>("games", [])

    function addUser(name: string){
        let newId = crypto.randomUUID()
        setUsers(prev => ({
            ...prev, 
            [newId]: {...defaultUser, id: newId, name}
        }))
    }

    function deleteUser(id: string){
        setUsers(prev => 
            Object.fromEntries(
                Object.entries(prev).filter(kv => kv[0] != id)
            )
        )
    }

    function updateUser(id: string, user: Partial<User>){
        let newUser = {
            ...users[id],
            ...user
        }

        users[id] = newUser
        const newUsers = {...users}
        setUsers(newUsers)
    }

    return (
        <userContext.Provider value={{
            users,
            games,
            setGames,
            addUser,
            deleteUser,
            updateUser
        }}>
            {props.children}
        </userContext.Provider>
    )
}
