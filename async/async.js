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
  // через промис сделать так чтобы 2сек ожидал при редере всех карточек
  // возвращать юзеров 
}

const getAllCardsButton = document.getElementById('get-card-btn');
const textDownload = document.getElementById('download');
const loader = document.querySelector('.download__loader');
// Добавить карточки пользователей
getAllCardsButton.addEventListener('click', async () => {
  loader.classList.add('loader')
  try {
    textDownload.innerHTML = "Проверка наличия карточек";
    const dataUsers = await getUsers();
    if (userList.children.length === dataUsers.length) {
      textDownload.innerHTML = "Все карточки уже были загружены";

    } else {
      textDownload.innerHTML = "Догружаем отсутствующие карточки";
      await new Promise((resolve) => {
        setTimeout(() => {
          resolve()
        }, 2000)
      })
      renderCards(dataUsers);
      textDownload.innerHTML = "Отсутствующие карточки успешно загружены";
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
// по хорошему добавить бы проверку есть ли отображенные карточки]
allCardsDeleteButton.addEventListener('click', () => {
  if (userList.textContent.length > 0) {
    textDownload.innerHTML = "Все карточки удаляются";
    loader.classList.add('loader')
    setTimeout(() => {
      // userList.textContent = '';
      renderCards([]);
      console.log('функция удаления карт запущена')
      loader.classList.remove('loader')
      textDownload.innerHTML = "Все карточки удалены";
    }, 1500)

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

    const deleteButton = userClone.querySelector('.user-card__button');

    deleteButton.addEventListener('click', () => {
      const newUserCards = userCards.filter((user) => {
        return user.id !== card.id
      })
      textDownload.innerHTML = `Вы удалили пользователя id: ${card.id}. ${card.name} ${card.surname}`;
      setTimeout(() => {
        textDownload.innerHTML = ""
      }, 2000)
      renderCards(newUserCards);

    });
    userList.appendChild(userClone);
    // console.log(userClone);
    console.log(card.id);
  });

  localStorage.setItem('dataUsers', JSON.stringify(userCards));
  const dataUsers = localStorage.getItem('dataUsers');
  console.log(JSON.parse(dataUsers));

}

// при старте страницы загружаем данные с локального хранилища
try {
  const users = localStorage.getItem('dataUsers');
  const parsedUsers = JSON.parse(users);

  console.log(parsedUsers);

  if (users === null) {
    textDownload.innerHTML = "Нет данных для отображения, запрашиваем с сервера";
    loader.classList.add('loader')
    const dataUsers = await getUsers();
    renderCards(dataUsers);
    textDownload.innerHTML = "Данные успешно загружены";
  } else {
    textDownload.innerHTML = "Автозагрузка карточек из localStorage";
    loader.classList.add('loader')
    await new Promise ((resolve) => {
      setTimeout (() => {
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

// когда пустой, или равно нулл.
// при пустом масссиве когда удалил карточки через кнопку
