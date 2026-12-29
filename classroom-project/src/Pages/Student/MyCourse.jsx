import React, { useEffect } from 'react'
import Course from '../Course'
import { useDispatch, useSelector } from 'react-redux';
import { fetchMyCourse } from '../../Components/Store/CourseSlice';
import Layout from '../../Components/Layout/Layout';
import { Link } from 'react-router-dom';
import { fetchUser } from '../../Components/Store/UserSlice';

export default function MyCourse() {
    const dispatch=useDispatch();
    const state=useSelector((state)=>state)
   const courses=state?.course?.MycourseData.data
   const loading=state?.course?.loading
   const role=state?.User?.role
useEffect(()=>{
 dispatch(fetchMyCourse())
 dispatch(fetchUser())
},[dispatch])


  return (
    <Layout>
    <main className="workspace-page">
    <header className="workspace-heading">
      <h1>My courses</h1>
      <Link className="btn btn-primary" to={role === 'Instructor' ? '/create' : '/course'}>
        {role === 'Instructor' ? 'Create course' : 'Browse courses'}
      </Link>
    </header>
    {!loading?(
    courses?.length>0 ?(<div className=''>
        <div className="workspace-courses">
             {courses?.map(course=>(
                <Course key={course._id} {...course} source='myCourse'/>
            ))}
        </div>
    </div>):(
       <div className='no-Orders'>
       <h4 className='mb-3'>No courses yet</h4>
       <p className='d-flex'><Link to={role==='Student'?'/course':'/create'} className='btn btn-primary'>{role==='Student'?'Browse Courses':'Create course'}</Link></p>
       </div>
    )):(
      <div className="no-Orders">
                  <div className="spinner-border"style={{  }}role="status"> </div>
                  <span className="">Loading your courses…</span>
                </div>
    )}
    </main>
    </Layout>
  )
}


