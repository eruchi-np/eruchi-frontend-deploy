import React, { useState, useEffect } from 'react';
import { ONBOARD_CARD, ONBOARD_KICKER, ONBOARD_COPY, ONBOARD_STEP_COPY, ONBOARD_STEP_H2, ONBOARD_ERROR, ONBOARD_ACTIONS, ONBOARD_FORM, ONBOARD_LABEL, ONBOARD_INPUT, ONBOARD_INPUT_ERR, ONBOARD_STEP_META, ONBOARD_PROGRESS, ONBOARD_PILLS, ONBOARD_PILL_OFF, ONBOARD_PILL_ON, ONBOARD_CHECK_OFF, ONBOARD_CHECK_ON, ONBOARD_FOLLOWUP, TITLE, TAB_ON, TAB_OFF } from "../../onboarding/onboardingStyles";
import { Search, MapPin, AlertCircle } from 'lucide-react';
import { groupedMunicipalities, getMaxWards, municipalityData } from '../../../utils/municipalityData';
import ConfirmSame from '../ConfirmSame';

const AddressInfo = ({ formData, updateFormData, errors = {}, title = 'Address', copy = 'Tell us where you are living currently. You can update this every 6 months or if you change your address.', showProgress = true, saved = null, confirmed = {}, onConfirm }) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [showMunicipalityDropdown, setShowMunicipalityDropdown] = useState(false);
  const [wardError, setWardError] = useState('');

  // Filter municipalities based on search
  const filteredMunicipalities = Object.entries(groupedMunicipalities).reduce((acc, [type, municipalities]) => {
    const filtered = municipalities.filter(municipality =>
      municipality.name.toLowerCase().includes(searchTerm.toLowerCase())
    );
    if (filtered.length > 0) {
      acc[type] = filtered;
    }
    return acc;
  }, {});

  // Validate ward number when municipality changes
  useEffect(() => {
    if (formData.municipality && formData.wardNumber) {
      validateWardNumber(formData.wardNumber);
    }
  }, [formData.municipality]);

  const validateWardNumber = (ward) => {
    if (!formData.municipality) {
      setWardError('Please select a municipality first');
      return false;
    }

    const maxWards = getMaxWards(formData.municipality);
    const wardNum = parseInt(ward);

    if (isNaN(wardNum) || wardNum < 1) {
      setWardError('Ward number must be a positive number');
      return false;
    }

    if (wardNum > maxWards) {
      setWardError(`This municipality only has ${maxWards} wards`);
      return false;
    }

    setWardError('');
    return true;
  };

  const handleWardChange = (ward) => {
    updateFormData('wardNumber', ward);
    if (ward) {
      validateWardNumber(ward);
    } else {
      setWardError('');
    }
  };

  const handleMunicipalitySelect = (municipality) => {
    updateFormData('municipality', municipality.name);
    setShowMunicipalityDropdown(false);
    setSearchTerm('');
    
    // Clear ward number if the new municipality has fewer wards
    if (formData.wardNumber) {
      const maxWards = municipality.wards;
      const currentWard = parseInt(formData.wardNumber);
      if (currentWard > maxWards) {
        updateFormData('wardNumber', '');
        setWardError(`Please select a ward number between 1 and ${maxWards}`);
      }
    }
  };

  const getSelectedMunicipalityInfo = () => {
    if (!formData.municipality) return null;
    return municipalityData.find(m => m.name === formData.municipality);
  };

  const selectedMunicipality = getSelectedMunicipalityInfo();

  // Create unique key for each municipality by combining name, type, and index
  const createMunicipalityKey = (municipality, index, type) => {
    return `${municipality.name}-${municipality.type}-${type}-${index}`;
  };

  return (
    <div className="onboard-step">
      <h2 className={ONBOARD_STEP_H2}>{title}</h2>
      <p className={ONBOARD_STEP_COPY}>{copy}</p>
      
      <div className="space-y-8">
        {/* Municipality Selection */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Municipality / Rural Municipality
          </label>
          
          <div className="relative">
            {/* Search Input */}
            <div className="relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
              <input
                type="text"
                placeholder="Search for your municipality..."
                // While searching: only show what the user typed (never auto-fill first option).
                // When closed: show the chosen municipality, or blank.
                value={showMunicipalityDropdown ? searchTerm : (formData.municipality || '')}
                onChange={(e) => {
                  setSearchTerm(e.target.value);
                  if (!showMunicipalityDropdown) setShowMunicipalityDropdown(true);
                }}
                onFocus={() => {
                  setSearchTerm('');
                  setShowMunicipalityDropdown(true);
                }}
                onBlur={() => {
                  // Delay so a click on a list item still registers
                  setTimeout(() => setShowMunicipalityDropdown(false), 150);
                }}
                className="w-full pl-10 pr-3 py-3 border-2 border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 bg-white transition-all duration-200"
                autoComplete="off"
              />
            </div>

            {/* Municipality Dropdown */}
            {showMunicipalityDropdown && (
              <div className="absolute z-10 w-full mt-2 bg-white border-2 border-gray-200 rounded-xl shadow-lg shadow-gray-100 max-h-80 overflow-auto">
                <div className="p-4 border-b border-gray-200 bg-gray-50">
                  <div className="flex items-center justify-between">
                    <span className="text-sm font-medium text-gray-700">Select Municipality</span>
                    <button
                      type="button"
                      onClick={() => setShowMunicipalityDropdown(false)}
                      className="text-gray-400 hover:text-gray-600"
                    >
                      ×
                    </button>
                  </div>
                </div>

                <div className="py-2">
                  {Object.keys(filteredMunicipalities).length === 0 ? (
                    <div className="px-4 py-8 text-center text-gray-500">
                      <MapPin className="h-8 w-8 mx-auto mb-2 text-gray-300" />
                      <div>No municipalities found</div>
                      <div className="text-sm">Try searching with different keywords</div>
                    </div>
                  ) : (
                    Object.entries(filteredMunicipalities).map(([type, municipalities]) => (
                      <div key={type}>
                        <div className="px-4 py-2 bg-gray-50 border-y border-gray-100">
                          <span className="text-xs font-semibold text-gray-500 uppercase tracking-wide">
                            {type}
                          </span>
                        </div>
                        {municipalities.map((municipality, index) => (
                          <div
                            key={createMunicipalityKey(municipality, index, type)} // Use unique key with index
                            className="px-4 py-3 cursor-pointer hover:bg-blue-50 transition-colors border-b border-gray-100 last:border-b-0"
                            onMouseDown={(e) => {
                              e.preventDefault(); // keep focus so blur doesn't close before select
                              handleMunicipalitySelect(municipality);
                            }}
                          >
                            <div className="flex items-center justify-between">
                              <div>
                                <div className="font-medium text-gray-900">
                                  {municipality.name}
                                </div>
                                <div className="text-sm text-gray-500 flex items-center mt-1">
                                  <MapPin className="h-3 w-3 mr-1" />
                                  {municipality.type} • {municipality.wards} wards
                                </div>
                              </div>
                              {formData.municipality === municipality.name && (
                                <div className="w-2 h-2 bg-blue-500 rounded-full"></div>
                              )}
                            </div>
                          </div>
                        ))}
                      </div>
                    ))
                  )}
                </div>
              </div>
            )}
          </div>

          {errors.municipality && !formData.municipality && (
            <p className={ONBOARD_ERROR}>{errors.municipality}</p>
          )}
          <ConfirmSame saved={saved?.municipality} value={formData.municipality} confirmed={confirmed.municipality} onConfirm={() => onConfirm?.('municipality')} />

          {/* Selected Municipality Info */}
          {selectedMunicipality && (
            <div className="mt-3 p-3 bg-green-50 border border-green-200 rounded-lg">
              <div className="flex items-center">
                <MapPin className="h-4 w-4 text-green-600 mr-2" />
                <div>
                  <span className="font-medium text-green-800">
                    {selectedMunicipality.name}
                  </span>
                  <span className="text-green-600 text-sm ml-2">
                    ({selectedMunicipality.type} • {selectedMunicipality.wards} wards)
                  </span>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Ward Number */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Ward Number
          </label>
          <div className="relative">
            <input
              type="number"
              min="1"
              max={selectedMunicipality ? selectedMunicipality.wards : 99}
              value={formData.wardNumber || ''}
              onChange={(e) => handleWardChange(e.target.value)}
              placeholder="Enter ward number"
              disabled={!formData.municipality}
              className={`w-full px-4 py-3 border-2 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 transition-all duration-200 ${
                !formData.municipality 
                  ? 'border-gray-200 bg-gray-100 text-gray-400 cursor-not-allowed' 
                  : wardError 
                    ? 'border-red-300 bg-white' 
                    : 'border-gray-200 bg-white hover:border-gray-300'
              }`}
            />
            {!formData.municipality && (
              <div className="absolute inset-0 bg-gray-100 bg-opacity-50 rounded-xl flex items-center justify-center">
                <span className="text-sm text-gray-500"></span>
              </div>
            )}
          </div>

          {/* Ward Validation Messages */}
          <ConfirmSame saved={saved?.wardNumber} value={formData.wardNumber} confirmed={confirmed.wardNumber} onConfirm={() => onConfirm?.('wardNumber')} />

          {(wardError || errors.wardNumber) && (
            <div className="mt-2 flex items-center text-red-600 text-sm">
              <AlertCircle className="h-4 w-4 mr-1" />
              {wardError || errors.wardNumber}
            </div>
          )}

          {selectedMunicipality && !wardError && formData.wardNumber && (
            <div className="mt-2 text-green-600 text-sm">
              ✓ Valid ward number for {selectedMunicipality.name}
            </div>
          )}

          {selectedMunicipality && !formData.wardNumber && (
            <div className="mt-2 text-gray-500 text-sm">
              Enter a number between 1 and {selectedMunicipality.wards}
            </div>
          )}
        </div>
      </div>

      {showProgress ? (
        <>
          <div className={ONBOARD_STEP_META}>
            <span>Step 2 of 3</span>
            <strong>Address</strong>
          </div>
          <div className={ONBOARD_PROGRESS}>
            <span style={{ width: "66%" }} />
          </div>
        </>
      ) : null}
    </div>
  );
};

export default AddressInfo;