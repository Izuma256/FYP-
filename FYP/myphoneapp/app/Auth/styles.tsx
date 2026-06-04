import { Platform, StyleSheet } from "react-native";

export default StyleSheet.create({
  //  Logo Section 
  logoContainer: {
    width: "100%",
    justifyContent: "center",
    alignItems: "center",
    marginTop: 30,
    marginBottom: 40,
  },

  logo: {
    width: 150,
    height: 150,
    resizeMode: "contain",
  },

  //  Login Title 
  text_header: {
    color: "#111827",
    fontSize: 32,
    fontWeight: "800",
    marginBottom: 8,
    letterSpacing: -0.5,
  },
  
  text_subtitle: {
    color: "#6B7280",
    fontSize: 16,
    marginBottom: 30,
    fontWeight: "500",
  },

  //Login Input Section
  loginContainer: {
    paddingHorizontal: 25,
    marginTop: 10,
  },

  action: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#fff",
    borderRadius: 16,
    paddingHorizontal: 15,
    paddingVertical: Platform.OS === 'ios' ? 14 : 8,
    marginBottom: 16,
    borderWidth: 1,
    borderColor: "#010102",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.03,
    shadowRadius: 4,
    elevation: 2,
  },

  smallIcon: {
    fontSize: 20,
    marginRight: 12,
    color: "#0F766E",
  },

  textInput: {
    flex: 1,
    color: "#111827",
    fontSize: 16,
    fontWeight: "500",
  },

  // Buttons 
  button: {
    alignItems: "center",
    marginTop: 20,
    paddingHorizontal: 25,
  },

  inBut: {
    width: "100%",
    borderRadius: 16,
    alignItems: "center",
    shadowColor: "#0F766E",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 5,
    overflow: 'hidden',
  },

  inButGradient: {
    width: "100%",
    paddingVertical: 16,
    alignItems: "center",
    justifyContent: "center",
  },

  googleButton: {
    width: "100%",
    backgroundColor: "#fff",
    paddingVertical: 16,
    borderRadius: 16,
    alignItems: "center",
    marginTop: 15,
    flexDirection: "row",
    justifyContent: "center",
    borderWidth: 1,
    borderColor: "#E5E7EB",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 4,
    elevation: 2,
  },

  googleButtonText: {
    color: "#374151",
    fontSize: 16,
    fontWeight: "700",
    marginLeft: 10,
  },

  textSign: {
    color: "white",
    fontSize: 18,
    fontWeight: "700",
    letterSpacing: 0.5,
  },

  bottomButton: {
    flexDirection: "row",
    justifyContent: "center",
    marginTop: 25,
  },
  
  forgotText: {
    color: "#0F766E",
    fontWeight: "600",
    fontSize: 14,
  },

  inBut2: {
    backgroundColor: "#F3F4F6",
    width: 50,
    height: 50,
    borderRadius: 25,
    justifyContent: "center",
    alignItems: "center",
    marginHorizontal: 10,
  },

  smallIcon2: {
    fontSize: 22,
    color: "#4B5563"
  },

  bottomText: {
    fontSize: 14,
    color: "#6B7280",
    marginTop: 5,
    fontWeight: "500",
    textAlign: "center",
  },
});
