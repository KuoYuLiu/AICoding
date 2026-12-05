#include <stdio.h>

int main(void) {
    char name[64];
    int age;
    scanf("%63s %d", name, &age);
    printf("Name: %s\n", name);
    printf("Age: %d\n", age);
    printf("Bye!\n");
    return 0;
}
