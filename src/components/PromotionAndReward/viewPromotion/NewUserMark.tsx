import { FaUserGroup } from 'react-icons/fa6';

const NewUserMark = () => {
    return (
        <div className="flex flex-col gap-1">
            <div className="flex items-center gap-2">
                <FaUserGroup className="text-primary size-5 shrink-0" />
                <p className="text-sm font-medium">New Users Only</p>
            </div>
            <span className="text-sm text-gray-600">
                Only new user will be able to claim this promotion
            </span>
        </div>
    );
};

export default NewUserMark;
