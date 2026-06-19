const {
  User,
  Child,
  Parent,
  ClassLevel,
  sequelize
} = require("../../models");


const registerChild = async (req, res) => {
  const t = await sequelize.transaction();

  try {
    const { id: userId } = req.user;

    let { children } = req.body;

    if (typeof children === "string") {
      children = JSON.parse(children);
    }

    if (!children || !Array.isArray(children) || children.length === 0) {
      await t.rollback();

      return res.status(400).json({
        success: false,
        message: "At least one child's data is required"
      });
    }

    let parent = await Parent.findOne({
      where: { userId },
      transaction: t
    });

    if (!parent) {
      const user = await User.findByPk(userId, {
        transaction: t
      });

      parent = await Parent.create(
        {
          userId,
          phone: user?.phone || ""
        },
        { transaction: t }
      );
    }

    const createdChildrenIds = [];

    for (const [index, childData] of children.entries()) {
      const {
        firstName,
        lastName,
        birthDate,
        gender,
        level,
        health_info,
        hasAllergies,
        allergyDetails,
        hasSpecialNeeds,
        specialNeedsDetails,
        medicalNotes,
        doctorContact
      } = childData;

      if (
        !firstName ||
        !lastName ||
        !birthDate ||
        !gender
      ) {
        throw new Error(
          `firstName, lastName, birthDate and gender are required`
        );
      }

      let classLevelId = null;

      if (level) {
        const classLevel = await ClassLevel.findOne({
          where: {
            label: level
          },
          transaction: t
        });

        if (classLevel) {
          classLevelId = classLevel.id;
        }
      }

   
const childProfile = await Child.create(
{
  firstName,
  lastName,

  parentId: parent.userId,

  birthDate,
  gender,

  classLevelId,

  enrollmentDate: new Date(),

  status: "pending",

  allergy:
    hasAllergies === '1' || health_info?.has_allergies || false,

  allergyDetails:
    allergyDetails || health_info?.allergy_details || "",

  specialNeeds:
    hasSpecialNeeds === '1' || health_info?.has_special_needs || false,

  specialNeedsDetails:
    specialNeedsDetails || health_info?.special_needs_details || "",

  medicalNotes:
    medicalNotes || health_info?.medical_notes || "",

  doctorContact:
    doctorContact || health_info?.doctor_contact || "",
        
  image: req.files?.[`child_photo_${index}`]?.[0]?.path || null,
  birthCertificate: req.files?.[`birth_certificate_${index}`]?.[0]?.path || null
},
{ transaction: t }
);

      createdChildrenIds.push(childProfile.id);
    }
  
    if (req.files?.parent_cin?.[0]) {
      await parent.update({ cin: req.files.parent_cin[0].path }, { transaction: t });
    }
  
    if (req.files?.family_book?.[0]) {
      await Child.update(
        { familyBook: req.files.family_book[0].path },
        { where: { id: createdChildrenIds }, transaction: t }
      );
    }

const fullCreatedChildren =
  await Child.findAll({
    where: {
      id: createdChildrenIds
    },
    include: [
      {
        model: ClassLevel,
        required: false
      }
    ],
    transaction: t
  });

    await t.commit();

    return res.status(201).json({
      success: true,
      message: `${fullCreatedChildren.length} child(ren) registered successfully`,
      data: fullCreatedChildren
    });

  } catch (error) {
    await t.rollback();

    console.error(
      "registerChild error:",
      error
    );

    return res.status(500).json({
      success: false,
      message: error.message
    });
  }
};



/**
 * Get all children for the authenticated parent
 * GET /api/parent/children
 */
const getChildren = async (req, res) => {
  try {
    const { id: userId } = req.user;

const children = await Child.findAll({
  where: { parentId: userId },
  include: [
    { model: Parent },
    { model: ClassLevel, required: false }
  ]
});

    return res.status(200).json({
      success: true,
      data: children
    });
  } catch (error) {
    console.error("getChildren error:", error);
    return res.status(500).json({ success: false, message: error.message });
  }
};

module.exports = { registerChild, getChildren };
