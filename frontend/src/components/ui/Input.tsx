interface Props extends React.InputHTMLAttributes<HTMLInputElement> {}

const Input = (props: Props) => {
    return (
        <input 
            {...props} 
            className="w-full bg-gray-100 rounded-lg px-3 py-2 outline-none focus:ring-1 focus:ring-gray-300"
        />
    )
}
export default Input;