import { BaseResponse } from '../libs/utils/BaseRespone.js';
import StudySet from '../models/StudySet.js';
import Folder from '../models/Folder.js';
import StudySession from '../models/StudySession.js';
import mongoose from 'mongoose';

export const getStatistical = async (req, res) => {
  try {
    const userId = req.account.id;

    const userObjectId = mongoose.Types.ObjectId.createFromHexString(userId);

    const studySets = await StudySet.countDocuments({ ownerId: userObjectId });

    const folders = await Folder.countDocuments({ createdBy: userObjectId });

    const studySessions = await StudySession.find({ userId: userObjectId });
    const uniqueDays = new Set();

    studySessions.forEach((session) => {
      const date = new Date(session.startedAt).toISOString().split('T')[0];
      uniqueDays.add(date);
    });

    const daysStudied = uniqueDays.size;

    const uniqueCardsStudied = new Set();
    studySessions.forEach((session) => {
      if (session.cardsStudied && Array.isArray(session.cardsStudied)) {
        session.cardsStudied.forEach((cardId) => {
          uniqueCardsStudied.add(cardId.toString());
        });
      }
    });

    const cardsStudied = uniqueCardsStudied.size;

    const statisticalData = {
      studySets,
      folders,
      daysStudied,
      cardsStudied,
    };

    return res.status(200).json(new BaseResponse({ code: 200, message: 'Success', result: statisticalData }));
  } catch (error) {
    res.status(500).json(new BaseResponse({ code: 500, message: error.message }));
  }
};
