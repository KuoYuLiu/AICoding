#include <stdio.h>

int main(void) {
    int age, student;
    scanf("%d %d", &age, &student);
    int price = 200;
    if (age < 12 || age >= 65) price = 100;
    else if (student && age >= 12 && age <= 25) price = 160;
    printf("%d\n", price);
    return 0;
}
