import {
  DyvixModal,
  DYVIX_MODAL_ELEMENT,
  type DyvixModalElements
} from '../../../src';

export function ModalTest() {
  const types = Object.values(DYVIX_MODAL_ELEMENT);
  const optionatedTypes = ['select', 'd-select', 'autocomplete'];

  const simpleHeightTestData = Array.from({ length: 9 }, (_, i) => ({
    type: 'text',
    name: `field_${i}`,
    placeholder: `Extended Field ${i + 1}`,
    amount: 1
  }));
  const stressTestData = Array.from({ length: 2 }, (_, i) => {
    const randomEleType = types[Math.floor(Math.random() * types.length)];
    let props = { type: randomEleType, amount: (i % 3) + 1 };
    let placeholder = [];
    let name = [];
    let options = [];

    for (let j = 0; j < props.amount; j++) {
      placeholder.push(`Test Field ${i + 1}_${j + 1}`);
      name.push(`dynamic_field_${i + 1}_${j + 1}`);
      options.push([1, 2, 3, 4, 5, 6, 7, 8, 9, 10]);
    }
    props = {
      ...props,
      ...{
        placeholder: placeholder,
        name: name,
        ...(options.length > 0 && { options: options })
      }
    };

    return props;
  });

  return (
    <DyvixModal
      dynamicPositioning={false}
      animation={'flip'}
      steps={[
        {
          title: 'Account Details',
          elements: [
            {
              amount: 1,
              type: 'text',
              name: 'username',
              placeholder: 'username'
            }
          ]
        },
        {
          title: 'Security',
          elements: [
            {
              type: 'password',
              name: 'password',
              placeholder: 'Password',
              amount: 1
            }
          ]
        }
      ]}
      onSubmit={(data) => console.log(data)}
      onChange={(data) => console.log(data)}
    />
  );
}
