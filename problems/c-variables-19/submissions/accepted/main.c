#include <stdio.h>

int main(void) {
    int price, paid;
    scanf("%d %d", &price, &paid);
    if (paid < price) {
        printf("不足\n");
        return 0;
    }
    int change = paid - price;
    if (change == 0) {
        printf("剛好\n");
        return 0;
    }
    int coins[7] = {1000, 500, 100, 50, 10, 5, 1};
    for (int i = 0; i < 7; i++) {
        int count = change / coins[i];
        change %= coins[i];
        if (count > 0) printf("%d x %d\n", coins[i], count);
    }
    return 0;
}
