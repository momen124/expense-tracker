import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import RadioButton from "../components/RadioButton";
import InputField from "../components/InputField";
import { useMutation } from "@apollo/client";
import { SIGN_UP } from "../graphql/mutations/user.mutation";
import { useAuth } from "../context/AuthContext";
import toast from "react-hot-toast";

const SignUpPage = () => {
  const navigate = useNavigate();
  const { refetchUser } = useAuth();

  const [signUpData, setSignUpData] = useState({
    username: "",
    email: "",
    password: "",
    gender: "",
  });

  const [signup, { loading }] = useMutation(SIGN_UP, {
    onCompleted: () => {
      refetchUser();
      toast.success("Account created successfully!");
      navigate("/");
    },
    onError: (error) => {
      console.error("Error:", error);
      toast.error(error.message || "Signup failed");
    }
  });

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    
    if (!signUpData.username || !signUpData.email || !signUpData.password) {
      return toast.error("Please fill in all required fields");
    }

    try {
      await signup({
        variables: {
          username: signUpData.username,
          email: signUpData.email,
          password: signUpData.password,
        },
      });
    } catch (error) {
      // Error handled by onError callback
    }
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value, type } = e.target;

    if (type === "radio") {
      setSignUpData((prevData) => ({
        ...prevData,
        gender: value,
      }));
    } else {
      setSignUpData((prevData) => ({
        ...prevData,
        [name]: value,
      }));
    }
  };

  return (
    <div className='h-screen flex justify-center items-center'>
      <div className='flex rounded-lg overflow-hidden z-50 bg-gray-300'>
        <div className='w-full bg-gray-100 min-w-80 sm:min-w-96 flex items-center justify-center'>
          <div className='max-w-md w-full p-6'>
            <h1 className='text-3xl font-semibold mb-6 text-black text-center'>Sign Up</h1>
            <h1 className='text-sm font-semibold mb-6 text-gray-500 text-center'>
              Join to keep track of your expenses
            </h1>
            <form className='space-y-4' onSubmit={handleSubmit}>
              <InputField
                label='Username'
                id='username'
                name='username'
                value={signUpData.username}
                onChange={handleChange}
                required
              />
              
              <InputField
                label='Email'
                id='email'
                name='email'
                type='email'
                value={signUpData.email}
                onChange={handleChange}
                required
              />

              <InputField
                label='Password'
                id='password'
                name='password'
                type='password'
                value={signUpData.password}
                onChange={handleChange}
                required
              />
              
              <div className='flex gap-10'>
                <RadioButton
                  id='male'
                  label='Male'
                  value='male'
                  onChange={handleChange}
                  checked={signUpData.gender === "male"}
                />
                <RadioButton
                  id='female'
                  label='Female'
                  value='female'
                  onChange={handleChange}
                  checked={signUpData.gender === "female"}
                />
              </div>

              <div>
                <button
                  type='submit'
                  className='w-full bg-black text-white p-2 rounded-md hover:bg-gray-800 focus:outline-none focus:bg-black focus:ring-2 focus:ring-offset-2 focus:ring-gray-900 transition-colors duration-300 disabled:opacity-50 disabled:cursor-not-allowed'
                  disabled={loading}
                >
                  {loading ? "Loading..." : "Sign Up"}
                </button>
              </div>
            </form>
            <div className='mt-4 text-sm text-gray-600 text-center'>
              <p>
                Already have an account?{" "}
                <Link to='/login' className='text-black hover:underline'>
                  Login here
                </Link>
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default SignUpPage;