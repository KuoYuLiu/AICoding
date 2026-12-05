#include <stdio.h>

int main(void) {
    int choice;
    do {
        scanf("%d", &choice);
        if (choice == 1) printf("start\n");
        else if (choice == 2) printf("stop\n");
        else if (choice != 0) printf("unknown\n");
    } while (choice != 0);
    printf("bye\n");
    return 0;
}
