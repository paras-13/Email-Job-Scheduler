const Spinner = ({text}:{text:string}) => {
  return (
    <>
    <div className="w-4 h-4 border-2 border-gray-400 border-t-transparent rounded-full animate-spin"></div>
        {text}...
    </>
  )
}

export default Spinner