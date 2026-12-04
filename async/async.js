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
  try {
    textDownload.innerHTML = "Проверка наличия карточек";
    actualUsersList = await getUsers();
    if (userList.children.length === actualUsersList.length) {
      textDownload.innerHTML = "Все карточки уже были загружены";

    } else {
      textDownload.innerHTML = "Догружаем отсутствующие карточки";
      await new Promise((resolve) => {
        setTimeout(() => {
          resolve()
        }, 2000)
      })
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
  }
});

const allCardsDeleteButton = document.getElementById('delete-all-card-btn');
// Удалить карточки пользователей
allCardsDeleteButton.addEventListener('click', () => {
  if (userList.textContent.length > 0) {
    textDownload.innerHTML = "Все карточки удаляются";
    loader.classList.add('loader')
    setTimeout(() => {
      renderCards([]);
      console.log('функция удаления карт запущена')
      loader.classList.remove('loader')
      textDownload.innerHTML = "Все карточки удалены";
    }, 1500)
    setData();
  } else {
    textDownload.innerHTML = "Нет карточек для удаления";
  }
});

// Рендерим карточки
const cardTemplate = document.getElementById('user-card-template');
const userList = document.querySelector('.users-list');

function renderCards(userCards) {
  userList.textContent = '';
  userCards.forEach((card) => {
    const userClone = cardTemplate.content.cloneNode(true);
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
  localStorage.setItem('dataUsers', JSON.stringify(actualUsersList));
}
const dataUsers = localStorage.getItem('dataUsers');
const parsedUsers = JSON.parse(dataUsers);
console.log(parsedUsers);

//удаляем выбранную карточку
userList.addEventListener('click', (event) => {
  const deleteButton = event.target.closest('.user-card__button');
  const userCard = event.target.closest('.user-card');
  if (deleteButton) {
    console.log('кнопка найдена', userCard);
    const id = Number(userCard.querySelector('.user-card__id').textContent);
    const name = userCard.querySelector('.user-card__name').textContent;
    const surname = userCard.querySelector('.user-card__surname').textContent;
    actualUsersList = actualUsersList.filter((user) => {
      return user.id !== id
    })
    console.log(actualUsersList)
    textDownload.innerHTML = `Вы удалили пользователя id: ${id}. ${name} ${surname}`;
    setTimeout(() => {
      textDownload.innerHTML = ""
    }, 2000)
    renderCards(actualUsersList);
    setData();
  }

});

// при старте страницы загружаем данные с локального хранилища
try {
  if (dataUsers === null) {
    textDownload.innerHTML = "Нет данных для отображения, запрашиваем с сервера";
    loader.classList.add('loader')
    actualUsersList = await getUsers();
    renderCards(actualUsersList);
    textDownload.innerHTML = "Данные успешно загружены";
    setData();

  } else {
    textDownload.innerHTML = "Автозагрузка карточек из localStorage";
    loader.classList.add('loader')
    await new Promise((resolve) => {
      setTimeout(() => {
        resolve();
      }, 2000);
    })
    renderCards(parsedUsers || []);
    textDownload.innerHTML = "Автозагрузка карточек из localStorage успешно завершена";
  }

  if (parsedUsers !== null && parsedUsers.length == 0) {
    textDownload.innerHTML = "Все данные были удалены вами, загрузите их вручную";

  } else {
    setTimeout(() => {
      textDownload.innerHTML = "";
    }, 2000)
  }

} catch (error) {
  textDownload.innerHTML = error.message

} finally {
  loader.classList.remove('loader')
}