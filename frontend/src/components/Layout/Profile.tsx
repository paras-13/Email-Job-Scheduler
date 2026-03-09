import { useState } from "react";
import { SlArrowDown } from "react-icons/sl";
import Button from "../ui/Button";
import { useAuth } from "../../context/AuthContext";

interface ProfileProps {
  name: string
  email: string
  avatar?: string | null
}

const Profile = ({name, email, avatar}: ProfileProps) => {
    const {logout} = useAuth();
    const [openModel, setOpenModal] = useState(false);

    const handleLogout = () => {
        logout();
    }
 
    return (
    <div className="bg-green-50 rounded-2xl p-2 my-2">
        <div className="flex items-center gap-3  w-full">
            {avatar ? (
                <img
                    src={avatar}
                    alt="Avatar"
                    className="w-8 h-8 rounded-full object-cover"
                />
            ) : (
                <div className="w-8 h-8 rounded-full bg-gray-300 flex items-center justify-center text-gray-600 font-semibold">
                    {name.charAt(0).toUpperCase()}
                </div>
            )}
            <div>
                <p className="font-semibold text-gray-800">{name}</p>
                <p className="text-gray-600 text-sm">{email}</p>
            </div>
            <div className="ml-4 p-4 rounded-xl hover:bg-green-100" onClick={() => setOpenModal((prev) => !prev)}>
                <SlArrowDown className="text-gray-800"/>
            </div>
        </div> 
        {openModel && 
            <div className={"mt-2 delay-200"}> 
                <Button className="bg-green-50 w-2/3 border
                 border-gray-600 mx-2 text-gray-600 hover:bg-green-100
                  cursor-pointer hover:font-bold" 
                    onClick={handleLogout} 
                > 
                    Logout 
                </Button> 
            </div> 
        }
    </div>
  )
}
export default Profile;