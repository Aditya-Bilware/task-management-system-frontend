import ReactQuill from "react-quill-new";
import "react-quill-new/dist/quill.snow.css";
import {
  Box,
  Card,
  Typography,
  TextField,
  MenuItem,
  Button,
  Stack,
  Avatar,
  Autocomplete,
  Divider,
  Tooltip,
} from "@mui/material";

import { DatePicker } from "@mui/x-date-pickers/DatePicker";
import { LocalizationProvider } from "@mui/x-date-pickers/LocalizationProvider";

import { AdapterDateFns } from "@mui/x-date-pickers/AdapterDateFns";
import { getPriorityColor } from "../../utils/priority";
import { getStatusColor } from "../../utils/status";

import { useDispatch, useSelector } from "react-redux";
import { useLocation } from "react-router-dom";

import { useSnackbar } from "notistack";

import { useNavigate } from "react-router-dom";

import { useEffect, useState } from "react";
import { fetchEmployees } from "../../features/users/employeeSlice";
import { createTask } from "../../features/tasks/taskSlice";
import CreateTaskSkeleton from "../../components/skeletons/tasks/CreateTaskSkeleton";
import { quillModules } from "../../utils/quillModules";

const priorities = [
  "critical",
  "major",
  "minor",
  "blocker",
  "medium",
  "unassigned",
];

const statuses = [
  "in-progress",
  "next",
  "on-hold",
  "review",
  "done",
  "backlog",
  "rejected",
];

const enterpriseInputStyles = {
  "& .MuiOutlinedInput-root": {
    borderRadius: "14px",
    background: "#ffffff",
    fontSize: "0.92rem",
    fontWeight: 700,
    color: "#111827",
    transition: "all .2s ease",
    "& fieldset": {
      borderColor: "#e2e8f0",
    },
    "&:hover fieldset": {
      borderColor: "#cbd5e1",
    },
    "&.Mui-focused fieldset": {
      borderColor: "#2563eb",
      boxShadow: "0 0 0 4px rgba(37,99,235,0.10)",
    },
  },
};

const LabelText = ({ children, htmlFor }) => (
  <Typography
    component="label"
    htmlFor={htmlFor}
    sx={{
      fontSize: "1rem",
      fontWeight: 700,
      letterSpacing: "0.01em",
      color: "#334155",
      mb: 1,
    }}
  >
    {children}
  </Typography>
);

const CreateTask = () => {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const location = useLocation();

  const selectedEmployee = location.state?.employee || null;

  const { enqueueSnackbar } = useSnackbar();

  const { user } = useSelector((state) => state.auth);

  const { employees, employeesLoading } = useSelector(
    (state) => state.employee,
  );

  const { createTaskLoading } = useSelector((state) => state.tasks);

  const [formData, setFormData] = useState({
    title: "",
    description: "",
    priority: "unassigned",
    status: "next",
    assignedTo: selectedEmployee || null,
    dueDate: null,
  });

  const isFormValid =
    user?.role === "manager"
      ? formData.title.trim() && formData.priority && formData.assignedTo
      : formData.title.trim() && formData.priority;

  useEffect(() => {
    if (user?.role === "manager") {
      dispatch(fetchEmployees());
    }
  }, [dispatch, user]);

  if (employeesLoading) return <CreateTaskSkeleton />;

  const handleChange = (e) => {
    const { name, value } = e.target;

    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const handleSubmit = async () => {
    const payload = {
      title: formData.title,
      description: formData.description,
      priority: formData.priority,
      status: formData.status,
      assignedTo: formData.assignedTo?._id,
      dueDate: formData.dueDate?.toISOString(),
    };

    const res = await dispatch(createTask(payload));

    if (createTask.rejected.match(res)) {
      enqueueSnackbar(res.payload, {
        variant: "error",
      });
      return;
    }
    enqueueSnackbar(res.payload.message, {
      variant: "success",
    });
    navigate("/tasks");
  };

  return (
    <LocalizationProvider dateAdapter={AdapterDateFns}>
      <Box
        sx={{
          px: {
            xs: 2,
            sm: 3,
            md: 3,
            lg: 7,
          },
          py: {
            xs: 2,
            md: 3,
          },

          background: "#f8fafc",

          minHeight: "100vh",
        }}
      >
        <Box
          sx={{
            display: "grid",

            gridTemplateColumns: {
              xs: "1fr",
              xl: "1.8fr 0.9fr",
            },

            gap: 3,

            alignItems: "start",
          }}
        >
          {/* LEFT SIDE */}
          <Card
            elevation={0}
            sx={{
              borderRadius: "24px",

              border: "1px solid #e2e8f0",

              overflow: "hidden",
            }}
          >
            {/* HEADER */}
            <Box
              sx={{
                px: 3,
                py: 2.2,

                borderBottom: "1px solid #f1f5f9",

                display: "flex",

                alignItems: "center",

                gap: 1.5,
              }}
            >
              <Box>
                <Typography
                  sx={{
                    fontWeight: 800,

                    color: "#0f172a",

                    fontSize: "1.5rem",
                  }}
                >
                  Task Information
                </Typography>

                <Typography
                  sx={{
                    color: "#667283",
                    fontSize: "0.9rem",
                    mt: 0.2,
                  }}
                >
                  Fill all required task details
                </Typography>
              </Box>
            </Box>

            {/* FORM */}
            <Box
              sx={{
                p: {
                  xs: 2,
                  md: 3,
                },
              }}
            >
              <Stack spacing={3}>
                {/* TITLE */}
                <Box
                  sx={{
                    fontWeight: "700",
                  }}
                >
                  <LabelText>
                    Task Title <span style={{ color: "red" }}>*</span>
                  </LabelText>
                  <TextField
                    fullWidth
                    name="title"
                    value={formData.title}
                    onChange={handleChange}
                    placeholder="Enter task title"
                    sx={enterpriseInputStyles}
                  />
                </Box>

                {/* DESCRIPTION */}
                <Box>
                  <LabelText id="description">Description</LabelText>

                  <Box
                    sx={{
                      "& .ql-toolbar": {
                        border: "1px solid #e2e8f0",
                        borderRadius: "14px 14px 0 0",
                        background: "#ffffff",
                      },

                      "& .ql-container": {
                        border: "1px solid #e2e8f0",
                        borderTop: "none",
                        borderRadius: "0 0 14px 14px",
                        background: "#ffffff",
                        minHeight: "180px",
                        fontSize: "0.92rem",
                        fontWeight: 500,
                      },

                      "& .ql-editor": {
                        minHeight: "150px",
                        color: "#111827",
                      },

                      "& .ql-editor.ql-blank::before": {
                        color: "#94a3b8",
                        fontStyle: "normal",
                      },
                      "& .ql-tooltip": {
                        zIndex: 1,
                      },
                    }}
                  >
                    <ReactQuill
                      theme="snow"
                      value={formData.description}
                      onChange={(value) =>
                        setFormData((prev) => ({
                          ...prev,
                          description: value,
                        }))
                      }
                      modules={quillModules}
                      placeholder="Enter task description..."
                      bounds=".MuiDialog-paper"
                    />
                  </Box>
                </Box>

                {/* PRIORITY + STATUS */}
                <Box
                  sx={{
                    display: "grid",
                    gridTemplateColumns: {
                      xs: "1fr",
                      md: "1fr 1fr",
                    },
                    gap: 2,
                  }}
                >
                  <Box>
                    <LabelText htmlFor="priority-input">
                      Priority <span style={{ color: "red" }}>*</span>
                    </LabelText>

                    <Autocomplete
                      id="priority-input"
                      options={priorities}
                      value={formData.priority}
                      disableClearable
                      getOptionLabel={(option) => option}
                      onChange={(e, value) => {
                        setFormData((prev) => ({
                          ...prev,
                          priority: value,
                        }));
                      }}
                      renderOption={(props, priority) => {
                        const colors = getPriorityColor(priority);

                        return (
                          <Box component="li" {...props}>
                            <Typography
                              sx={{
                                color: colors.color,
                                fontSize: "0.9rem",
                                fontWeight: 900,
                                textTransform: "capitalize",
                              }}
                            >
                              {priority}
                            </Typography>
                          </Box>
                        );
                      }}
                      renderInput={(params) => (
                        <TextField
                          {...params}
                          inputProps={{
                            ...params.inputProps,
                            "aria-labelledby": "priority-label",
                          }}
                          sx={{
                            ...enterpriseInputStyles,
                            "& .MuiInputBase-input": {
                              textTransform: "capitalize",
                            },
                          }}
                        />
                      )}
                    />
                  </Box>

                  <Box>
                    <LabelText htmlFor="status-input">Status</LabelText>

                    <Autocomplete
                      id="status-input"
                      options={statuses}
                      value={formData.status}
                      disableClearable
                      getOptionLabel={(option) => option.replace("-", " ")}
                      onChange={(e, value) => {
                        setFormData((prev) => ({
                          ...prev,
                          status: value,
                        }));
                      }}
                      renderOption={(props, status) => {
                        const colors = getStatusColor(status);

                        return (
                          <Box component="li" {...props}>
                            <Typography
                              sx={{
                                color: colors.color,
                                fontSize: "0.9rem",
                                fontWeight: 900,
                                textTransform: "capitalize",
                                cursor: "pointer",
                              }}
                            >
                              {status.replace("-", " ")}
                            </Typography>
                          </Box>
                        );
                      }}
                      renderInput={(params) => (
                        <TextField
                          {...params}
                          sx={{
                            ...enterpriseInputStyles,
                            "& .MuiInputBase-input": {
                              textTransform: "capitalize",
                            },
                          }}
                        />
                      )}
                    />
                  </Box>
                </Box>

                {/* ASSIGN + DUE DATE */}
                <Box
                  sx={{
                    display: "grid",

                    gridTemplateColumns: {
                      xs: "1fr",
                      md: "1fr 1fr",
                    },

                    gap: 2,
                  }}
                >
                  {/* ASSIGNED TO */}
                  <Box>
                    <LabelText>
                      Assign To <span style={{ color: "red" }}>*</span>
                    </LabelText>{" "}
                    {user?.role === "manager" ? (
                      <Autocomplete
                        options={employees}
                        value={formData.assignedTo}
                        onChange={(e, value) => {
                          setFormData((prev) => ({
                            ...prev,
                            assignedTo: value,
                          }));
                        }}
                        getOptionLabel={(emp) => emp.name}
                        renderOption={(props, emp) => {
                          const { key, ...optionProps } = props;

                          return (
                            <Box
                              key={key}
                              component={"li"}
                              {...optionProps}
                              sx={{
                                display: "flex",
                                alignItems: "center",
                                gap: 1.5,
                                py: 1,
                              }}
                            >
                              <Avatar
                                sx={{
                                  width: 32,
                                  height: 32,
                                  fontSize: "0.78rem",
                                  bgcolor: "#2563eb",
                                  fontWeight: 600,
                                }}
                              >
                                {emp.name[0]}
                              </Avatar>
                              <Box>
                                <Typography
                                  sx={{
                                    fontSize: "0.88rem",
                                    fontWeight: 600,
                                    color: "#0f172a",
                                  }}
                                >
                                  {emp.name}
                                </Typography>
                                <Typography
                                  sx={{ fontSize: "0.75rem", color: "#64748b" }}
                                >
                                  {emp.employeeCode}
                                </Typography>
                              </Box>
                            </Box>
                          );
                        }}
                        renderInput={(params) => (
                          <TextField
                            {...params}
                            placeholder="Select Employee"
                            sx={enterpriseInputStyles}
                          />
                        )}
                      />
                    ) : (
                      <TextField
                        fullWidth
                        value={`${user.name}`}
                        disabled
                        sx={enterpriseInputStyles}
                      />
                    )}
                  </Box>

                  {/* DUE DATE */}
                  <Box>
                    <LabelText>Due Date</LabelText>

                    <DatePicker
                      format="dd-MM-yyyy"
                      value={formData.dueDate}
                      disablePast
                      onChange={(newValue) =>
                        setFormData((prev) => ({
                          ...prev,
                          dueDate: newValue,
                        }))
                      }
                      slotProps={{
                        textField: {
                          fullWidth: true,
                          sx: {
                            "& .MuiPickersSectionList-root": {
                              opacity: 1,
                              color: "#4b5563",
                            },
                            "& .MuiPickersSectionList-root:not([data-placeholder='true']), & input":
                              {
                                color: "#111827",
                              },
                          },
                        },
                      }}
                    />
                  </Box>
                </Box>

                <Divider />

                {/* ACTIONS */}
                <Box
                  sx={{
                    display: "flex",

                    justifyContent: "flex-end",

                    gap: 1.5,
                  }}
                >
                  <Tooltip
                    title={!isFormValid ? "Fill required fields first" : ""}
                    arrow
                  >
                    <span>
                      <Button
                        variant="contained"
                        onClick={handleSubmit}
                        title={!isFormValid && "Fill required fields first"}
                        disabled={!isFormValid || createTaskLoading}
                        sx={{
                          borderRadius: "12px",
                          textTransform: "none",
                          px: 4,
                          py: 1,
                          height: 48,
                          fontWeight: 700,
                          fontSize: "0.92rem",
                          letterSpacing: "0.01em",
                          boxShadow: "none",
                          background: "#2563eb",
                          "&:hover": {
                            background: "#1d4ed8",
                            boxShadow: "none",
                          },
                        }}
                      >
                        {createTaskLoading ? "Creating" : "Create Task"}
                      </Button>
                    </span>
                  </Tooltip>
                </Box>
              </Stack>
            </Box>
          </Card>
        </Box>
      </Box>
    </LocalizationProvider>
  );
};

export default CreateTask;
