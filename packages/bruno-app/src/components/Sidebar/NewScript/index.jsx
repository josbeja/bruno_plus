import React, { useRef, useEffect } from 'react';
import { useFormik } from 'formik';
import toast from 'react-hot-toast';
import * as Yup from 'yup';
import Modal from 'components/Modal';
import { useDispatch } from 'react-redux';
import { newFile } from 'providers/ReduxStore/slices/collections/actions';
import { validateName, validateNameError } from 'utils/common/regex';
import styled from 'styled-components';

const StyledWrapper = styled.div`
  .collection-file-extension {
    color: ${(props) => props.theme.colors.brand};
  }
`;

const NewScript = ({ collectionUid, item, onClose }) => {
  const dispatch = useDispatch();
  const inputRef = useRef();

  const formik = useFormik({
    enableReinitialize: true,
    initialValues: {
      scriptName: ''
    },
    validationSchema: Yup.object({
      scriptName: Yup.string()
        .trim()
        .min(1, 'must be at least 1 character')
        .max(255, 'must be 255 characters or less')
        .required('name is required')
        .test('is-valid-name', function (value) {
          return !!validateName(value) || this.createError({ message: validateNameError(value) });
        })
    }),
    onSubmit: (values) => {
      dispatch(
        newFile({
          name: values.scriptName,
          type: 'js',
          collectionUid,
          itemUid: item ? item.uid : null
        })
      )
        .then(() => {
          toast.success('New script created!');
          onClose();
        })
        .catch((err) => toast.error(err ? err.message : 'An error occurred while creating script file'));
    }
  });

  useEffect(() => {
    if (inputRef && inputRef.current) {
      inputRef.current.focus();
    }
  }, [inputRef]);

  return (
    <StyledWrapper>
      <Modal
        size="md"
        title="New Script"
        confirmText="Create"
        handleConfirm={() => formik.handleSubmit()}
        handleCancel={onClose}
        dataTestId="new-script-modal"
      >
        <form className="bruno-form" onSubmit={(e) => e.preventDefault()}>
          <div>
            <label htmlFor="scriptName" className="block font-semibold">
              Filename
            </label>
            <div className="relative">
              <input
                id="script-name"
                data-testid="new-script-name-input"
                type="text"
                name="scriptName"
                ref={inputRef}
                className="block textbox mt-2 !pr-6 w-full"
                autoComplete="off"
                autoCorrect="off"
                autoCapitalize="off"
                spellCheck="false"
                onChange={formik.handleChange}
                value={formik.values.scriptName || ''}
              />
              <div className="absolute right-2 top-0 bottom-0 h-full flex items-center collection-file-extension">
                .js
              </div>
            </div>
            {formik.touched.scriptName && formik.errors.scriptName ? (
              <div className="text-red-500">{formik.errors.scriptName}</div>
            ) : null}
          </div>
        </form>
      </Modal>
    </StyledWrapper>
  );
};

export default NewScript;
