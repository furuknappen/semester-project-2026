import type { LoginResponse } from "../api/authService";
import { renderCreateListingmodal } from "../components/renderCreateListingmodal";
import { renderUpdateProfileModal } from "../components/renderUpdateProfileModal";
import { renderYourBidsList } from "../components/renderYourBidsList";
import { renderYourListingsList } from "../components/renderYourListingsList";
import { getOneProfile } from "../hooks/getOneProfile";
import { localStorageUtil } from "../utils/storageUtils";

const urlParams = new URLSearchParams(window.location.search).get("name");
const profileName =
  urlParams ?? localStorageUtil.load<LoginResponse>("user")?.data.name ?? null;

if (profileName) {
  renderProfilePage(profileName);
} else {
  window.location.href = "../index.html";
}

async function renderProfilePage(profileName: string) {

  
  renderYourBidsList(profileName);
  renderYourListingsList(profileName);



  const profileImgDiv = document.getElementById(
    "profile-img",
  ) as HTMLImageElement;

  const result = await getOneProfile(profileName);
  if (result.ok) {
    const profile = result.value.data;

    const h1 = document.getElementById("profile-h1") as HTMLHeadingElement
    h1.textContent = `Profile of ${profile.name}`
    
    const bannerContainer = document.getElementById(
      "banner-container",
    ) as HTMLSpanElement;

    const bannerImg = document.createElement("img") as HTMLImageElement;
    bannerImg.classList.add(
      "w-full",
      "h-full",
      "block",
      "object-cover",
      "md:rounded-xl",
    );
    if (profile.banner) {
      bannerImg.src = profile.banner.url;
      bannerImg.alt = profile.banner.alt ?? "";
    }

    bannerContainer.append(bannerImg);

    const userImage = document.createElement("img") as HTMLImageElement;
    userImage.classList.add(
      "w-20",
      "aspect-square",
      "object-cover",
      "border-5",
      "border-background-light",
      "dark:border-background-dark",
      "rounded-full",
      "lg:w-28",
      "content-container",
    );

    if (profile.avatar) {
      userImage.src = profile.avatar?.url;

      userImage.alt = profile.avatar?.alt ?? "No alt-text provided";
    }
    profileImgDiv.append(userImage);

    const profileNameElement = document.getElementById(
      "profile-name",
    ) as HTMLHeadingElement;
    profileNameElement.textContent = profile.name;

    const descriptionSection = document.getElementById(
      "description-section",
    ) as HTMLElement;

    const descriptionContainer = document.createElement("div");
    descriptionContainer.classList.add(
      "col-span-4",
      "lg:col-span-3",
      "content-container",
      "p-6",
      "lg:p-6",
      "divide-y",
      "divide-line-light",
    );

    const descriptionHeading = document.createElement("p");
    descriptionHeading.textContent = "Bio";
    descriptionHeading.classList.add("sub-heading");

    const descriptionText = document.createElement("p");
    if (!profile.bio) {
      if(profileName == profile.name){descriptionText.textContent = `You have no bio yet`;} else {
         descriptionText.textContent = `${profile.name} has no bio yet`;
      }
      
    } else {
      descriptionText.textContent = profile.bio;
    }
    descriptionText.classList.add();
    descriptionContainer.append(descriptionHeading, descriptionText);
    descriptionSection.append(descriptionContainer);

    const loggedInProfile =
      localStorageUtil.load<LoginResponse>("user")?.data.name;
    if (loggedInProfile === profileName) {

      
      const openCreateListingModal = document.createElement("button");
      openCreateListingModal.type = "button";
      openCreateListingModal.classList.add(
        "btn",
        "flex",
        "gap-1",
        "items-center",
        "block",
        "my-auto",
      );
      openCreateListingModal.innerHTML =
        `<svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.25" stroke-linecap="round" stroke-linejoin="round" class="icon icon-tabler icons-tabler-outline icon-tabler-plus"><path stroke="none" d="M0 0h24v24H0z" fill="none" /><path d="M12 5l0 14" /><path d="M5 12l14 0" /></svg>` +
        "Create listing";

      const updateProfileBtn = document.createElement("button");
      updateProfileBtn.type = "button";
      updateProfileBtn.innerHTML =
        `<svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.25" stroke-linecap="round" stroke-linejoin="round" class="icon icon-tabler icons-tabler-outline icon-tabler-edit"><path stroke="none" d="M0 0h24v24H0z" fill="none" /><path d="M7 7h-1a2 2 0 0 0 -2 2v9a2 2 0 0 0 2 2h9a2 2 0 0 0 2 -2v-1" /><path d="M20.385 6.585a2.1 2.1 0 0 0 -2.97 -2.97l-8.415 8.385v3h3l8.385 -8.415" /><path d="M16 5l3 3" /></svg>` +
        "Edit Profile";
      updateProfileBtn.classList.add("btn", "flex", "gap-2", "items-center");

      const btnRow = document.createElement("div");
      btnRow.classList.add(
        "flex",
        "flex-row",
        "gap-4",
        "justify-center",
        "col-span-4",
        "lg:absolute",
        "lg:-top-16",
        "lg:right-0",
        "lg:gap-6",
        "lg:col-span-0",
      );
      btnRow.append(openCreateListingModal, updateProfileBtn);

      descriptionSection.append(btnRow);

      const balanceHeading = document.createElement("h2");
      balanceHeading.id = "balance-heading";
      balanceHeading.textContent = "Your credit balance";
      balanceHeading.classList.add("sub-heading");

      const creditBalance = document.createElement("p");
      creditBalance.textContent = profile.credits + "$";
      creditBalance.classList.add(
        "text-3xl",
        "font-bold",
        "text-center",
        "mt-4",
      );

      const balanceSection = document.createElement("section");
      balanceSection.setAttribute("aria-labelledby", "balance-heading");
      balanceSection.classList.add(
        "content-container",
        "divide-y",
        "divide-line-light",
        "p-4",
        "w-full",
        "max-w-100",
        "mx-auto",
        "col-span-4",
        "lg:col-span-1",
        "lg:w-full",
      );
      updateProfileBtn?.addEventListener("click", (e) => {
        e.preventDefault();
        renderUpdateProfileModal(profile);
      });

      openCreateListingModal?.addEventListener("click", (e) => {
        e.preventDefault();
        renderCreateListingmodal();
      });

      balanceSection.append(balanceHeading, creditBalance);
      descriptionSection.append(balanceSection);
    }

    const openBannerDialogBtn = document.getElementById(
      "profile-banner-gallery-open",
    );
    const openPicDialogBtn = document.getElementById(
      "profile-pic-gallery-open",
    );
    const dialog = document.getElementById("gallery-dialog");
    const fullImg = document.getElementById("gallery-full");
    const closeDialogBtn = document.getElementById("gallery-close");

    if (
      !(openBannerDialogBtn instanceof HTMLButtonElement) ||
      !(openPicDialogBtn instanceof HTMLButtonElement) ||
      !(dialog instanceof HTMLDialogElement) ||
      !(fullImg instanceof HTMLImageElement) ||
      !(closeDialogBtn instanceof HTMLButtonElement)
    ) {
      // .textContent = "Gallery elements missing";
      return;
    }

    openBannerDialogBtn.addEventListener("click", () => {
      console.log("click");
      fullImg.src = profile.banner.url;
      fullImg.alt = profile.banner.alt;
      dialog.showModal();
    });

    openPicDialogBtn.addEventListener("click", () => {
      console.log("click");
      fullImg.src = profile.avatar.url;
      fullImg.alt = profile.avatar.alt;
      dialog.showModal();
    });

    closeDialogBtn.addEventListener("click", () => dialog.close());
    dialog.addEventListener("click", (event) => {
      if (event.target === dialog) dialog.close();
    });

    //
  }
}
