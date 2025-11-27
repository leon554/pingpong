
import { Navbar } from "./Navbar";
import { Outlet } from "react-router-dom"; 

export function Layout(){
    return(
        <>
            <Navbar/>
            <main className="pt-10">
                <Outlet/> 
            </main>
        </>
    )
}
