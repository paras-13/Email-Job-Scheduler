import cx from 'classnames';

interface Props extends React.ButtonHTMLAttributes<HTMLButtonElement> {
    children: React.ReactNode
}

const Button = ({children, className="", ...props} : Props) => {
    return (
        <button
            {...props}
            className={cx('px-4 py-2 rounded-lg', className)}
        >
            {children}
        </button>
    );
}
export default Button;