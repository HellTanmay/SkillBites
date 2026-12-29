import {combineReducers, configureStore} from '@reduxjs/toolkit'
import courseReducer from './CourseSlice'
import lectureReducer from './RecordSlice'

import UserReducer from './UserSlice'
import SubmitReducer  from './SubmitSlice'
import extraReducer from './ExtraSlice'
import PaymentReducer from './PaymentSlice'
import QuizzReducer from './QuizzSlice'
import CategoryReducer  from './CategorySlice'
import AssignmentReducer from './AssignmentSlice'

const reduce = combineReducers({
        User:UserReducer,
        course:courseReducer,
        Lecture:lectureReducer,
        Submissions:SubmitReducer,
        Extras:extraReducer,
        Payments:PaymentReducer,
        Quizzes:QuizzReducer,
        Categories:CategoryReducer,
        fetchAssignments:AssignmentReducer,
});

export const store = configureStore({
  reducer(state, action) {
    if (action.type === "session/expired" || (action.type === "LoggedOut/fulfilled" && action.payload?.success)) {
      return reduce(undefined, action);
    }
    return reduce(state, action);
  },
  devTools: import.meta.env.DEV,
});
