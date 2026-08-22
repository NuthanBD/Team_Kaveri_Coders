const { recommendShelter } = require("../algorithms/allocation");
const { listShelters } = require("./shelterService");

function recommendAllocation(victimGroup) {
  return recommendShelter(victimGroup, listShelters());
}

module.exports = {
  recommendAllocation
};
