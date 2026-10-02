import React, { useRef, useEffect } from 'react';
import { useFormik } from 'formik';
import * as Yup from 'yup';
import Modal from 'components/Modal';
import { useDispatch } from 'react-redux';
import { renameFile } from 'providers/ReduxStore/slices/collections/actions';
import { validateName, validateNameError } from 'utils/common/regex';
import toast from 'react-hot-toast';
import styled from 'styled-components';

const StyledWrapper = styled.div`
  .collection-file-extension {
    color: ${(props) => props.theme.colors.brand};
  }
`;

const RenameCollectionFile = ({ collectionUid, item, onClose }) => {
  const dispatch = useDispatch();
  const inputRef = useRef();

  const formik = useFormik({
    enableReinitialize: true,
    initialValues: {
      name: (item.filename || item.name).replace(new RegExp(`\\.${item.type}$`), '')
    },
    validationSchema: Yup.object({
      name: Yup.string()
        .min(1, 'must be at least 1 character')
        .max(255, 'must be 255 characters or less')
        .required('name is required')
        .test('is-valid-name', function (value) {
          return !!validateName(value) || this.createError({ message: validateNameError(value) });
        })
    }),
    onSubmit: (values) => {
      dispatch(
        renameFile({
          newName: values.name,
          itemUid: item.uid,
          collectionUid
        })
      )
        .then(() => {
          toast.success('File renamed!');
          onClose();
        })
        .catch((err) => {
          toast.error(err ? err.message : 'An error occurred while renaming the file');
        });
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
        size="sm"
        title="Rename File"
        confirmText="Rename"
        handleConfirm={() => formik.handleSubmit()}
        handleCancel={onClose}
      >
        <form className="bruno-form" onSubmit={(e) => e.preventDefault()}>
          <div>
            <label htmlFor="name" className="block font-semibold">
              File Name
            </label>
            <div className="relative">
              <input
                id="collection-file-name"
                type="text"
                name="name"
                ref={inputRef}
                className="block textbox mt-2 !pr-6 w-full"
                autoComplete="off"
                autoCorrect="off"
                autoCapitalize="off"
                spellCheck="false"
                onChange={formik.handleChange}
                value={formik.values.name || ''}
              />
              <div className="absolute right-2 top-0 bottom-0 h-full flex items-center collection-file-extension">
                .{item?.type}
              </div>
            </div>
            {formik.touched.name && formik.errors.name ? (
              <div className="text-red-500">{formik.errors.name}</div>
            ) : null}
          </div>
        </form>
      </Modal>
    </StyledWrapper>
  );
};

export default RenameCollectionFile;
