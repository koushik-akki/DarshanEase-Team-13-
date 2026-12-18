import dotenv from 'dotenv';
import crypto from 'crypto';
import mongoose from 'mongoose';
import connectDB from './config/db.js';
import User from './models/User.js';
import Temple from './models/Temple.js';
import DarshanSlot from './models/DarshanSlot.js';
import Booking from './models/Booking.js';
import Payment from './models/Payment.js';
import Notification from './models/Notification.js';

dotenv.config();

const getDateOffset = (days) => {
  const d = new Date();
  d.setDate(d.getDate() + days);
  return d.toISOString().slice(0, 10);
};

const seedDatabase = async () => {
  try {
    await connectDB();

    console.log('Clearing existing DarshanEase collections...');
    await Promise.all([
      Notification.deleteMany({}),
      Payment.deleteMany({}),
      Booking.deleteMany({}),
      DarshanSlot.deleteMany({}),
      Temple.deleteMany({}),
      User.deleteMany({})
    ]);

    console.log('Creating admin and devotee accounts...');
    const admin = await User.create({
      name: 'Temple Administrator',
      email: 'admin@darshanease.com',
      password: 'Admin@123',
      role: 'admin',
      phone: '9000000001',
      city: 'Tirupati'
    });

    const devotee1 = await User.create({
      name: 'Aarav Sharma',
      email: 'devotee@darshanease.com',
      password: 'User@123',
      role: 'user',
      phone: '9876543210',
      city: 'Hyderabad'
    });

    const devotee2 = await User.create({
      name: 'Priya Nair',
      email: 'priya@darshanease.com',
      password: 'User@123',
      role: 'user',
      phone: '9845012345',
      city: 'Kochi'
    });

    console.log('Seeding 5 sacred temples...');
    const templeDocs = await Temple.insertMany([
      {
        name: 'Sabarimala Temple',
        location: 'Pathanamthitta',
        state: 'Kerala',
        deity: 'Lord Ayyappa',
        description:
          'Nestled amidst the lush Western Ghats in the Periyar Tiger Reserve, Sabarimala Sree Dharma Sastha Temple is one of the most revered pilgrimage destinations in India, welcoming millions of devotees after traditional 41-day vratham.',
        timings: '03:00 AM - 01:00 PM & 03:00 PM - 11:00 PM',
        dressCode: 'Traditional Black/Blue Dhoti & Kurta',
        image: '/uploads/sabarimala.svg',
        highlights: ['18 Sacred Golden Steps (Pathinettam Padi)', 'Makaravilakku & Mandala Pooja', 'Pamba River Sacred Bath'],
        ticketCategories: [
          { name: 'Sarva Darshan', price: 0, description: 'Virtual Queue standard darshan pass' },
          { name: 'Special Entry Darshan', price: 350, description: 'Expedited queue access via Neyyabhishekam lane' },
          { name: 'VIP Break Darshan', price: 1000, description: 'Early morning Nirmalyam darshan pass' }
        ],
        createdBy: admin._id
      },
      {
        name: 'Tirumala Tirupati Temple',
        location: 'Tirupati',
        state: 'Andhra Pradesh',
        deity: 'Lord Venkateswara (Balaji)',
        description:
          'Situated atop the sacred seven hills of Tirumala, Sri Venkateswara Swamy Temple is an architectural marvel of Dravidian heritage and the spiritual heart of Kaliyuga Vaikuntha.',
        timings: '02:30 AM - 11:30 PM',
        dressCode: 'Dhoti / Kurta-Pyjama for Men, Saree / Salwar for Women',
        image: '/uploads/tirumala.svg',
        highlights: ['Ananda Nilayam Golden Vimana', 'Srivari Laddu Prasadam', 'Suprabhata & Archana Sevas'],
        ticketCategories: [
          { name: 'Sarva Darshan', price: 0, description: 'Time-slotted free Vaikuntam Queue darshan' },
          { name: 'Special Entry Darshan', price: 300, description: 'Sheeghra Darshanam expedited pass' },
          { name: 'VIP Break Darshan', price: 1200, description: 'Protocol morning darshan near Sanctum' }
        ],
        createdBy: admin._id
      },
      {
        name: 'Srisailam Mallikarjuna Temple',
        location: 'Srisailam',
        state: 'Andhra Pradesh',
        deity: 'Lord Mallikarjuna Swamy & Goddess Bhramaramba',
        description:
          'Perched on the Nallamala hills overlooking the Krishna River, Srisailam is uniquely blessed as both one of the twelve sacred Jyotirlingas and one of the eighteen Maha Shakti Peethas.',
        timings: '04:30 AM - 10:00 PM',
        dressCode: 'Traditional Indian attire',
        image: '/uploads/srisailam.svg',
        highlights: ['Dwadasa Jyotirlinga Shrine', 'Shakti Peetha Sanctum', 'Nallamala Forest & Patalaganga'],
        ticketCategories: [
          { name: 'Sarva Darshan', price: 0, description: 'General Queue Darshan' },
          { name: 'Special Entry Darshan', price: 250, description: 'Sheeghra Darshanam & Mukhamandapam view' },
          { name: 'VIP Break Darshan', price: 900, description: 'Sparsha Darshanam priority pass' }
        ],
        createdBy: admin._id
      },
      {
        name: 'Kanipakam Vinayaka Temple',
        location: 'Chittoor',
        state: 'Andhra Pradesh',
        deity: 'Lord Varasiddhi Vinayaka',
        description:
          'Famous for its self-manifested (Swayambhu) idol of Lord Ganesha residing inside a sacred spring well, Kanipakam Temple is revered as the shrine of truth and auspicious beginnings.',
        timings: '04:00 AM - 09:30 PM',
        dressCode: 'Modest traditional attire',
        image: '/uploads/kanipakam.svg',
        highlights: ['Swayambhu Growing Idol', 'Sacred Bahuda River Pushkarini', 'Brahmotsavam Celebrations'],
        ticketCategories: [
          { name: 'Sarva Darshan', price: 0, description: 'Free General Queue Darshan' },
          { name: 'Special Entry Darshan', price: 200, description: 'Antaralaya Priority Darshan' },
          { name: 'VIP Break Darshan', price: 750, description: 'Abhishekam & Aarti Darshan Pass' }
        ],
        createdBy: admin._id
      },
      {
        name: 'Yadadri Lakshmi Narasimha Temple',
        location: 'Yadagirigutta',
        state: 'Telangana',
        deity: 'Lord Lakshmi Narasimha Swamy',
        description:
          'Constructed entirely in Krishna Shila black granite atop Yadagirigutta hill, Yadadri Temple blends ancient Agama architecture with grand golden gopurams and serene cave sanctum traditions.',
        timings: '04:00 AM - 09:45 PM',
        dressCode: 'Traditional attire mandatory for Break Darshan',
        image: '/uploads/yadadri.svg',
        highlights: ['Krishna Shila Black Granite Architecture', 'Swarna Vimana Gopuram', 'Sacred Cave Sanctum'],
        ticketCategories: [
          { name: 'Sarva Darshan', price: 0, description: 'Free Dharmadarshanam queue' },
          { name: 'Special Entry Darshan', price: 250, description: 'Sheeghra Darshanam pass' },
          { name: 'VIP Break Darshan', price: 1000, description: 'Morning & Evening Break Darshan' }
        ],
        createdBy: admin._id
      }
    ]);

    console.log('Generating darshan slots for the next 7 days...');
    const slotTemplates = [
      { startTime: '06:00 AM', endTime: '08:00 AM', categoryIdx: 2, totalCapacity: 30 },
      { startTime: '08:30 AM', endTime: '11:00 AM', categoryIdx: 1, totalCapacity: 100 },
      { startTime: '11:30 AM', endTime: '02:00 PM', categoryIdx: 0, totalCapacity: 200 },
      { startTime: '04:00 PM', endTime: '06:30 PM', categoryIdx: 1, totalCapacity: 100 },
      { startTime: '07:00 PM', endTime: '09:00 PM', categoryIdx: 0, totalCapacity: 180 }
    ];

    const slotDocs = [];
    for (let day = 0; day < 7; day += 1) {
      const dateStr = getDateOffset(day);
      templeDocs.forEach((temple) => {
        slotTemplates.forEach((tpl) => {
          const cat = temple.ticketCategories[tpl.categoryIdx] || temple.ticketCategories[0];
          slotDocs.push({
            temple: temple._id,
            date: dateStr,
            startTime: tpl.startTime,
            endTime: tpl.endTime,
            categoryName: cat.name,
            price: cat.price,
            totalCapacity: tpl.totalCapacity,
            bookedCount: 0,
            status: 'open'
          });
        });
      });
    }

    const insertedSlots = await DarshanSlot.insertMany(slotDocs);

    // Create sample bookings, payments, and notifications
    console.log('Creating sample bookings, payments, and notifications...');
    const tirumalaSlot = insertedSlots.find(
      (s) => s.temple.toString() === templeDocs[1]._id.toString() && s.categoryName === 'Special Entry Darshan'
    );
    const sabarimalaSlot = insertedSlots.find(
      (s) => s.temple.toString() === templeDocs[0]._id.toString() && s.categoryName === 'VIP Break Darshan'
    );
    const yadadriSlot = insertedSlots.find(
      (s) => s.temple.toString() === templeDocs[4]._id.toString() && s.categoryName === 'Special Entry Darshan'
    );

    // 1. Confirmed paid booking for devotee1
    await DarshanSlot.findByIdAndUpdate(tirumalaSlot._id, { $inc: { bookedCount: 2 } });
    const booking1 = await Booking.create({
      bookingRef: 'DE-20261217-TIR001',
      user: devotee1._id,
      temple: templeDocs[1]._id,
      slot: tirumalaSlot._id,
      darshanDate: tirumalaSlot.date,
      timeSlot: `${tirumalaSlot.startTime} - ${tirumalaSlot.endTime}`,
      categoryName: tirumalaSlot.categoryName,
      devotees: [
        { name: 'Aarav Sharma', age: 28, gender: 'Male', idProofType: 'Aadhaar', idProofNumber: 'XXXX-XXXX-4512' },
        { name: 'Meera Sharma', age: 26, gender: 'Female', idProofType: 'Aadhaar', idProofNumber: 'XXXX-XXXX-9821' }
      ],
      ticketCount: 2,
      totalAmount: tirumalaSlot.price * 2,
      status: 'confirmed',
      paymentStatus: 'paid',
      qrToken: crypto.randomUUID()
    });

    await Payment.create({
      booking: booking1._id,
      user: devotee1._id,
      temple: templeDocs[1]._id,
      transactionId: 'PAY-DE-9182A4F1',
      orderId: 'ORD-DE-7712B101',
      amount: booking1.totalAmount,
      method: 'UPI',
      status: 'success'
    });

    // 2. Cancelled booking with refund_pending for devotee2
    const booking2 = await Booking.create({
      bookingRef: 'DE-20261217-SAB002',
      user: devotee2._id,
      temple: templeDocs[0]._id,
      slot: sabarimalaSlot._id,
      darshanDate: sabarimalaSlot.date,
      timeSlot: `${sabarimalaSlot.startTime} - ${sabarimalaSlot.endTime}`,
      categoryName: sabarimalaSlot.categoryName,
      devotees: [
        { name: 'Priya Nair', age: 31, gender: 'Female', idProofType: 'Passport', idProofNumber: 'N7845123' }
      ],
      ticketCount: 1,
      totalAmount: sabarimalaSlot.price,
      status: 'cancelled',
      paymentStatus: 'refund_requested',
      cancellationReason: 'Rescheduling pilgrimage dates',
      cancelledAt: new Date(),
      qrToken: crypto.randomUUID()
    });

    await Payment.create({
      booking: booking2._id,
      user: devotee2._id,
      temple: templeDocs[0]._id,
      transactionId: 'PAY-DE-5519C204',
      orderId: 'ORD-DE-3319D808',
      amount: booking2.totalAmount,
      method: 'Credit Card',
      status: 'refund_pending'
    });

    // 3. Pending payment booking for devotee1
    await DarshanSlot.findByIdAndUpdate(yadadriSlot._id, { $inc: { bookedCount: 1 } });
    const booking3 = await Booking.create({
      bookingRef: 'DE-20261217-YAD003',
      user: devotee1._id,
      temple: templeDocs[4]._id,
      slot: yadadriSlot._id,
      darshanDate: yadadriSlot.date,
      timeSlot: `${yadadriSlot.startTime} - ${yadadriSlot.endTime}`,
      categoryName: yadadriSlot.categoryName,
      devotees: [
        { name: 'Aarav Sharma', age: 28, gender: 'Male', idProofType: 'Aadhaar', idProofNumber: 'XXXX-XXXX-4512' }
      ],
      ticketCount: 1,
      totalAmount: yadadriSlot.price,
      status: 'pending_payment',
      paymentStatus: 'pending',
      qrToken: crypto.randomUUID()
    });

    await Notification.insertMany([
      {
        user: devotee1._id,
        title: 'Darshan Ticket Confirmed',
        message: `Your pass ${booking1.bookingRef} for Tirumala Tirupati Temple on ${booking1.darshanDate} is confirmed. Download your QR ticket anytime.`,
        type: 'booking',
        relatedBooking: booking1._id,
        isRead: false
      },
      {
        user: devotee1._id,
        title: 'Payment Pending',
        message: `Complete your payment of INR ${booking3.totalAmount} for Yadadri Lakshmi Narasimha Temple (${booking3.bookingRef}) to unlock your QR pass.`,
        type: 'payment',
        relatedBooking: booking3._id,
        isRead: false
      },
      {
        user: devotee2._id,
        title: 'Refund Request Received',
        message: `Cancellation confirmed for ${booking2.bookingRef}. Refund of INR ${booking2.totalAmount} is queued for admin approval.`,
        type: 'refund',
        relatedBooking: booking2._id,
        isRead: false
      }
    ]);

    console.log('DarshanEase database seeded successfully!');
    console.log('Admin   -> admin@darshanease.com / Admin@123');
    console.log('Devotee -> devotee@darshanease.com / User@123');
    console.log('Devotee -> priya@darshanease.com / User@123');
    await mongoose.connection.close();
    process.exit(0);
  } catch (error) {
    console.error('Seed error:', error);
    process.exit(1);
  }
};

seedDatabase();
