import { Link } from "react-router-dom"
  
export function Navbar(){
    return(
        <div className="bg-highlight h-10 flex justify-end
             items-center font-mono fixed top-0 left-0 w-full  z-50">
            <Link to="/">
                <button className="text-xs hover:cursor-pointer hover:bg-emerald-600
                    h-10 px-3">
                    Home
                </button>
            </Link>
            <Link to="/game">
                <button className="text-xs hover:cursor-pointer hover:bg-emerald-600
                    h-10 px-3">
                    Game
                </button>
            </Link>
            <Link to="/new">
                <button className="text-xs hover:cursor-pointer hover:bg-emerald-600
                    h-10 px-3">
                    New Player
                </button>
            </Link>
        </div>
    )
}
