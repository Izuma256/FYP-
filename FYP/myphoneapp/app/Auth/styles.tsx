import { StyleSheet } from "react-native";

export default StyleSheet.create({
  // --- Logo Section ---
  logoContainer: {
    width: "100%",
    justifyContent: "center",
    alignItems: "center",
    marginTop: 50,
    marginBottom: 30,
  },

  logo: {
    width: 200,
    height: 200,
    resizeMode: "contain",
  },

  // --- Login Title ---
  text_header: {
    color: "#420475",
    fontSize: 28,
    fontWeight: "700",
    marginBottom: 20,
    textAlign: "center",
  },

  // --- Login Input Section ---
  loginContainer: {
    paddingHorizontal: 25,
    marginTop: 10,
  },

  action: {
    flexDirection: "row",
    alignItems: "center",
    borderBottomWidth: 1,
    borderBottomColor: "#ccc",
    marginBottom: 20,
    paddingBottom: 5,
  },

  smallIcon: {
    fontSize: 20,
    marginRight: 10,
  },

  textInput: {
    flex: 1,
    color: "#333",
    fontSize: 16,
    paddingVertical: 5,
  },

  // --- Buttons ---
  button: {
    alignItems: "center",
    marginTop: 30,
  },

  inBut: {
    width: "85%",
    backgroundColor: "#420475",
    paddingVertical: 12,
    borderRadius: 10,
    alignItems: "center",
  },

  googleButton: {
    width: "85%",
    backgroundColor: "#DB4437",
    paddingVertical: 12,
    borderRadius: 10,
    alignItems: "center",
    marginTop: 15,
    flexDirection: "row",
    justifyContent: "center",
  },

  googleButtonText: {
    color: "white",
    fontSize: 18,
    fontWeight: "700",
    marginLeft: 10,
  },

  textSign: {
    color: "white",
    fontSize: 18,
    fontWeight: "700",
  },

  bottomButton: {
    flexDirection: "row",
    justifyContent: "center",
    marginTop: 10,
  },

  inBut2: {
    backgroundColor: "#420475",
    width: 60,
    height: 60,
    borderRadius: 60,
    justifyContent: "center",
    alignItems: "center",
    marginHorizontal: 10,
  },

  smallIcon2: {
    fontSize: 25,
  },

  bottomText: {
    fontSize: 13,
    color: "#333",
    marginTop: 5,
    fontWeight: "600",
    textAlign: "center",
  },
});
