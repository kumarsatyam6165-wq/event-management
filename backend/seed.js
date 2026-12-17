const dotenv = require('dotenv');
const mongoose = require('mongoose');
const connectDB = require('./config/db');
const User = require('./models/User');
const Event = require('./models/Event');
const Registration = require('./models/Registration');

dotenv.config();

const seedDatabase = async () => {
  try {
    await connectDB();

    // Clear existing collections for a clean reset
    await Registration.deleteMany({});
    await Event.deleteMany({});
    await User.deleteMany({});

    // Create sample users for all 3 roles
    const admin = await User.create({
      name: 'Dr. Ananya Verma',
      email: 'admin@college.edu',
      password: 'password123',
      role: 'admin',
      department: 'Student Affairs & Administration',
      phone: '+91 98765 00001',
    });

    const organizer1 = await User.create({
      name: 'Prof. Sarah Johnson',
      email: 'organizer@college.edu',
      password: 'password123',
      role: 'organizer',
      department: 'Computer Science & Engineering',
      phone: '+91 98765 00002',
    });

    const organizer2 = await User.create({
      name: 'Cultural Committee',
      email: 'cultural@college.edu',
      password: 'password123',
      role: 'organizer',
      department: 'Arts & Cultural Club',
      phone: '+91 98765 00003',
    });

    const student1 = await User.create({
      name: 'Aarav Sharma',
      email: 'student@college.edu',
      password: 'password123',
      role: 'student',
      department: 'B.Tech CSE (3rd Semester)',
      phone: '+91 98765 11111',
    });

    const student2 = await User.create({
      name: 'Priya Patel',
      email: 'priya@college.edu',
      password: 'password123',
      role: 'student',
      department: 'B.Tech IT (3rd Semester)',
      phone: '+91 98765 22222',
    });

    // Helper for relative dates so events always stay realistic
    const daysFromNow = (days) => {
      const d = new Date();
      d.setDate(d.getDate() + days);
      return d;
    };

    const events = await Event.insertMany([
      {
        title: 'Blockchain Technology Workshop',
        description:
          'Learn the fundamentals of blockchain architecture, smart contracts with Solidity, and build your very first decentralized application (DApp) from scratch with live mentorship.',
        category: 'Workshop',
        venue: 'Tech Lab A, Block 2',
        eventDate: daysFromNow(12),
        eventTime: '10:00 AM - 04:00 PM',
        registrationDeadline: daysFromNow(10),
        maxCapacity: 50,
        imageUrl:
          'https://images.unsplash.com/photo-1639762681485-074b7f938ba0?auto=format&fit=crop&w=1000&q=80',
        organizer: organizer1._id,
        organizerName: organizer1.name,
        status: 'upcoming',
        isApproved: true,
      },
      {
        title: 'Cultural Night 2026',
        description:
          'Join us for an unforgettable evening of music, classical & contemporary dance performances, theatre showcases, and campus talent celebrations under the stars.',
        category: 'Cultural',
        venue: 'Main Auditorium',
        eventDate: daysFromNow(18),
        eventTime: '06:00 PM - 10:00 PM',
        registrationDeadline: daysFromNow(15),
        maxCapacity: 200,
        imageUrl:
          'https://images.unsplash.com/photo-1492684223066-81342ee5ff30?auto=format&fit=crop&w=1000&q=80',
        organizer: organizer2._id,
        organizerName: organizer2.name,
        status: 'upcoming',
        isApproved: true,
      },
      {
        title: 'AI & Machine Learning Bootcamp',
        description:
          'Hands-on weekend bootcamp covering Python data pipelines, neural networks, and deploying real-world LLM applications on the cloud.',
        category: 'Technical',
        venue: 'Innovation Center Hall 1',
        eventDate: daysFromNow(25),
        eventTime: '09:30 AM - 05:00 PM',
        registrationDeadline: daysFromNow(22),
        maxCapacity: 80,
        imageUrl:
          'https://images.unsplash.com/photo-1555949963-aa79dcee981c?auto=format&fit=crop&w=1000&q=80',
        organizer: organizer1._id,
        organizerName: organizer1.name,
        status: 'upcoming',
        isApproved: true,
      },
      {
        title: '24-Hour Campus Hackathon',
        description:
          'Collaborate in teams of up to 4 to solve real campus and sustainability challenges. Exciting prizes, mentor office hours, and midnight snacks included!',
        category: 'Hackathon',
        venue: 'Central Library Atrium',
        eventDate: daysFromNow(32),
        eventTime: '09:00 AM (24 Hours)',
        registrationDeadline: daysFromNow(28),
        maxCapacity: 120,
        imageUrl:
          'https://images.unsplash.com/photo-1504384308090-c894fdcc538d?auto=format&fit=crop&w=1000&q=80',
        organizer: organizer1._id,
        organizerName: organizer1.name,
        status: 'upcoming',
        isApproved: true,
      },
      {
        title: 'Inter-Department Football Cup',
        description:
          'Annual college knockout football tournament featuring teams from CSE, ECE, Mechanical, and Civil departments.',
        category: 'Sports',
        venue: 'University Sports Ground',
        eventDate: daysFromNow(8),
        eventTime: '03:30 PM - 06:30 PM',
        registrationDeadline: daysFromNow(6),
        maxCapacity: 60,
        imageUrl:
          'https://images.unsplash.com/photo-1574629810360-7efbbe195018?auto=format&fit=crop&w=1000&q=80',
        organizer: organizer2._id,
        organizerName: organizer2.name,
        status: 'upcoming',
        isApproved: true,
      },
      {
        title: 'Web Development & Cloud Seminar',
        description:
          'Industry speakers shared modern React, Node.js, and MongoDB deployment practices with 3rd-semester engineering students.',
        category: 'Seminar',
        venue: 'Seminar Hall B',
        eventDate: daysFromNow(-10),
        eventTime: '11:00 AM - 01:30 PM',
        registrationDeadline: daysFromNow(-12),
        maxCapacity: 100,
        imageUrl:
          'https://images.unsplash.com/photo-1515187029135-18ee286d815b?auto=format&fit=crop&w=1000&q=80',
        organizer: organizer1._id,
        organizerName: organizer1.name,
        status: 'completed',
        isApproved: true,
      },
    ]);

    // Seed sample registrations
    await Registration.insertMany([
      { event: events[1]._id, student: student1._id, status: 'registered' },
      { event: events[5]._id, student: student1._id, status: 'registered' },
      { event: events[0]._id, student: student2._id, status: 'registered' },
      { event: events[1]._id, student: student2._id, status: 'registered' },
      { event: events[2]._id, student: student2._id, status: 'registered' },
    ]);

    console.log('Seed completed successfully!');
    console.log('Demo Accounts (password for all: password123):');
    console.log(`  Student:   ${student1.email}`);
    console.log(`  Organizer: ${organizer1.email}`);
    console.log(`  Admin:     ${admin.email}`);
    await mongoose.connection.close();
    process.exit(0);
  } catch (error) {
    console.error('Seed Error:', error);
    process.exit(1);
  }
};

seedDatabase();
