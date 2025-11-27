import { HashRouter as Router, Route, Routes } from "react-router-dom"
import Home from "./pages/Home"
import Game from "./pages/Game"
import NewPlayer from "./pages/NewPlayer"
import { Layout } from "./pages/Layout"
import UserProvider from "./providers/UserProvider"

function App() {
    return (
        <Router>
            <UserProvider>
                <Routes>
                    <Route element={<Layout/>}>
                        <Route path="/" element={<Home/>}/>
                        <Route path="/game" element={<Game/>}/>
                        <Route path="/new" element={<NewPlayer/>}/>
                    </Route>
                </Routes>
            </UserProvider>
        </Router>
    )
}

export default App
