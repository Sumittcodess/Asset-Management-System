import CompanyForm from './_component/CompanyForm'
import ProfileCard from './_component/ProfileCard'

export const metadata = {
  title: "Company",
  description: "Welcome to my website",
}

function page() {
  return (
    <div className="max-w-6xl mx-5 py-5">
      <div className="flex flex-col gap-2 items-center md:items-stretch">
        
        <div className="w-full flex justify-center ">
          <ProfileCard />
        </div>
        <div className="">
          <CompanyForm />
        </div>
        
      </div>
    </div>
  )
}

export default page