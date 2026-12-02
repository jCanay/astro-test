import { State, type PremioData } from "../components/Gift/ModernGift";

export const usePremios = () => {
  const apiUrl = "/api/premio/";

  const postState = async (premio: PremioData, state: State) => {
    try {
      const response = await fetch(apiUrl + state.toLowerCase(), {
        body: JSON.stringify(premio),
        method: "POST",
      });

      console.log("Resultado del POST:", response);

      return state;
    } catch (err) {
      console.error(err);
      return premio.state;
    }
  };

  return { postState };
};
