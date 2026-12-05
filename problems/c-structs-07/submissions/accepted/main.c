#include <stdio.h>
#include <string.h>

struct Item {
    char name[31];
    int qty, price;
};

int main(void) {
    struct Item it[50];
    int n, low = 0;
    long long value = 0;
    scanf("%d", &n);
    for (int i = 0; i < n; i++) {
        scanf("%30s %d %d", it[i].name, &it[i].qty, &it[i].price);
        value += (long long)it[i].qty * it[i].price;
        if (it[i].qty < 5) {
            printf("%s\n", it[i].name);
            low = 1;
        }
    }
    if (!low) printf("none\n");
    printf("%lld\n", value);
    return 0;
}
