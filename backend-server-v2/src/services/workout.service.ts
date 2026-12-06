import { Types } from "mongoose";
import { User } from "../models/user.model";
import { Workout } from "../models/workout.model";
import type { LogWorkoutInput } from "../validators/workout.validator";

export const logUserWorkout = async (userId: Types.ObjectId, input: LogWorkoutInput) => {
  const session = await Workout.create({
    userId,
    exerciseName: input.exerciseName,
    muscleGroup: input.muscleGroup,
    durationMinutes: input.durationMinutes,
    repsCompleted: input.repsCompleted,
    accuracyScore: input.accuracyScore,
    caloriesBurned: input.caloriesBurned,
    completedAt: new Date(),
  });

  await User.findByIdAndUpdate(userId, {
    $inc: {
      totalCaloriesBurned: input.caloriesBurned,
      completedWorkouts: 1,
    },
  });

  return session.toJSON();
};

export const getUserWorkoutHistory = async (userId: Types.ObjectId, limit = 30) => {
  const safeLimit = Math.min(Math.max(1, limit), 100);
  const workouts = await Workout.find({ userId })
    .sort({ completedAt: -1 })
    .limit(safeLimit)
    .select("-__v")
    .lean();

  return workouts;
};
