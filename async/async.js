async function getUsers() {
  const user = await fetch('./users.json');
  await new Promise((resolve) => {
    setTimeout(() => {
      resolve()
    }, 2000);
  });

  if (!user.ok) {
    throw new Error("Ошибка при загрузке данных")
  }

  const data = await user.json();
  console.log(data);
  return data.users
}

const getAllCardsButton = document.getElementById('get-card-btn');
const textDownload = document.getElementById('download');
const loader = document.querySelector('.download__loader');
// Добавить карточки пользователей
getAllCardsButton.addEventListener('click', async () => {
  loader.classList.add('loader')
  getAllCardsButton.disabled = true;
  allCardsDeleteButton.disabled = true;
  blockDeleteCardButton(true);
  try {
    textDownload.innerHTML = "Догружаем отсутствующие карточки";
    actualUsersList = await getUsers();
    if (userList.children.length === actualUsersList.length) {
      textDownload.innerHTML = "Все карточки уже были загружены";

    } else {
      renderCards(actualUsersList);
      textDownload.innerHTML = "Отсутствующие карточки успешно загружены";
      setData()
    }

    setTimeout(() => {
      textDownload.innerHTML = ""
    }, 2000)

  } catch (error) {
    textDownload.innerHTML = error.message;

  } finally {
    loader.classList.remove('loader')
    getAllCardsButton.disabled = false;
    allCardsDeleteButton.disabled = false;
    blockDeleteCardButton(false);
  }
});

const allCardsDeleteButton = document.getElementById('delete-all-card-btn');
// Удалить все карточки пользователей
allCardsDeleteButton.addEventListener('click', async () => {
  try {
    getAllCardsButton.disabled = true;
    allCardsDeleteButton.disabled = true;
    blockDeleteCardButton(true);
    if (userList.textContent.length > 0) {
      textDownload.innerHTML = "Все карточки удаляются";
      loader.classList.add('loader');

      await new Promise((resolve) => {
        setTimeout(() => {
          resolve()
        }, 1500);
      });

      actualUsersList = [];
      renderCards(actualUsersList);
      textDownload.innerHTML = "Все карточки удалены";
      setData();

    } else {
      textDownload.innerHTML = "Нет карточек для удаления";
    }

  } catch (error) {
    textDownload.innerHTML = error.message

  } finally {
    loader.classList.remove('loader')
    getAllCardsButton.disabled = false;
    allCardsDeleteButton.disabled = false;
    blockDeleteCardButton(false);
  }
});

// Рендерим карточки
const cardTemplate = document.getElementById('user-card-template');
const userList = document.querySelector('.users-list');

function renderCards(userCards) {
  userList.textContent = '';
  userCards.forEach((card) => {
    const userClone = cardTemplate.content.cloneNode(true);
    userClone.querySelector('.user-card__title').textContent = `${card.name} ${card.surname}`;
    userClone.querySelector('.user-card__id').textContent = card.id;
    userClone.querySelector('.user-card__name').textContent = card.name;
    userClone.querySelector('.user-card__surname').textContent = card.surname;
    userClone.querySelector('.user-card__age').textContent = card.age;
    userClone.querySelector('.user-card__email').textContent = card.email;

    userList.appendChild(userClone);
    console.log(card.id);
  });
}

// сохраняем в локальное хранилище
let actualUsersList = [];
console.log(actualUsersList)

function setData() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(actualUsersList));
}
const STORAGE_KEY = 'dataUsers';

// поиска и блокировка кнопок удаления на всех карточках
function blockDeleteCardButton(isDisabled) {
  const deleteCardsButton = userList.querySelectorAll('.user-card__button');

  deleteCardsButton.forEach((button) => {
    button.disabled = isDisabled;
  })
}

// Обработка нажатия на кнопку удаления карточки
userList.addEventListener('click', async (event) => {

  const deleteCardButton = event.target.closest('.user-card__button');
  const userCard = event.target.closest('.user-card');
  try {
    if (deleteCardButton) {
      getAllCardsButton.disabled = true;
      allCardsDeleteButton.disabled = true;
      blockDeleteCardButton(true);

      const id = Number(userCard.querySelector('.user-card__id').textContent);
      const title = userCard.querySelector('.user-card__title').textContent;
      deleteUser(id)

      await new Promise((resolve) => {
        setTimeout(() => {
          textDownload.innerHTML = `Вы удалили пользователя id: ${id}. ${title}`;
          resolve();
        }, 500)
      });
      renderCards(actualUsersList);
      setData();

      setTimeout(() => {
        textDownload.innerHTML = ""
        console.log('очистка сбщ')
      }, 2000)
    }

  } catch (error) {
    textDownload.innerHTML = error.message

  } finally {
    getAllCardsButton.disabled = false;
    allCardsDeleteButton.disabled = false;
    blockDeleteCardButton(false);
  }
});

// Удаление пользователя из массива по ID
function deleteUser(id) {
  actualUsersList = actualUsersList.filter((user) => {
    return user.id !== id
  })
  console.log(actualUsersList)
}

// при старте страницы загружаем данные с локального хранилища
try {
  const dataUsers = localStorage.getItem(STORAGE_KEY);

  if (dataUsers === null) {

    getAllCardsButton.disabled = true;
    allCardsDeleteButton.disabled = true;

    textDownload.innerHTML = "Нет данных для отображения, запрашиваем с сервера";
    loader.classList.add('loader')
    actualUsersList = await getUsers();
    renderCards(actualUsersList);
    textDownload.innerHTML = "Данные успешно загружены";
    setData();

  } else {

    getAllCardsButton.disabled = true;
    allCardsDeleteButton.disabled = true;

    textDownload.innerHTML = "Автозагрузка карточек из localStorage";
    loader.classList.add('loader')
    await new Promise((resolve) => {
      setTimeout(() => {
        resolve();
      }, 2000);
    })
    const parsedUsers = JSON.parse(dataUsers);
    console.log("преобразовали в массив", parsedUsers);
    actualUsersList = parsedUsers || [];
    renderCards(actualUsersList);
    textDownload.innerHTML = "Автозагрузка карточек из localStorage успешно завершена";
  }

  if (actualUsersList.length === 0) {
    textDownload.innerHTML = "Все данные были удалены вами, загрузите их вручную";

  } else {
    setTimeout(() => {
      textDownload.innerHTML = "";
    }, 2000)
  }

} catch (error) {
  textDownload.innerHTML = error.message
  console.log(error.message);

} finally {
  loader.classList.remove('loader')

  getAllCardsButton.disabled = false;
  allCardsDeleteButton.disabled = false;

}