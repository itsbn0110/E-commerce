import _ from "lodash";

const getInfoData = ({ fields = [], object = {} }) => {
  return _.pick(object, fields);
};

const getSelectData = (select = []) => {
  return Object.fromEntries(select.map((el) => [el, 1]));
};

const getUnSelectData = (select = []) => {
  return Object.fromEntries(select.map((el) => [el, 0]));
};

const removeUndefindedObject = (obj) => {
  Object.keys(obj).forEach((k) => {
    if (obj[k] == null) delete obj[k];
  });
  return obj;
};

const convertIdToMongooseObjectId = (id) => {
  return new mongoose.Types.ObjectId(id);
};
/**
 * Parses a nested object and updates it with a flattened structure

    {
        a: 1,
        b: {
            c: {
                f:6
            },
            d: 4,
            e: 5,
        }
    }
    final {
        a:1,
        b.c : {
            c.f: 6,
            d: 4,
            e: 5
        }
    }
 */

const updateNestedObjectParser = (obj) => {
  const final = {};
  Object.keys(obj).forEach((k) => {
    if (
      typeof obj[k] === "object" &&
      obj[k] !== null &&
      !Array.isArray(obj[k])
    ) {
      const response = updateNestedObjectParser(obj[k]);
      Object.keys(response).forEach((a) => {
        final[`${k}.${a}`] = response[a];
      });
    } else {
      final[k] = obj[k];
    }
  });

  return final;
};

export {
  getInfoData,
  getSelectData,
  getUnSelectData,
  removeUndefindedObject,
  updateNestedObjectParser,
  convertIdToMongooseObjectId,
};
