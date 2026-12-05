#include <stdio.h>
#include <string.h>

int main(void) {
    char name[51];
    scanf("%50s", name);
    printf("Hello, %s!\n%d\n", name, (int)strlen(name));
    return 0;
}
