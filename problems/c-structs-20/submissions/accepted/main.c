#include <stdio.h>
#include <string.h>

struct Account {
    char id[21];
    long long bal;
};

struct Account acc[50];
int count = 0;

struct Account *find(const char *id) {
    for (int i = 0; i < count; i++)
        if (strcmp(acc[i].id, id) == 0) return &acc[i];
    return NULL;
}

int main(void) {
    int q;
    char cmd[16], x[21], y[21];
    long long amt;
    scanf("%d", &q);
    while (q-- > 0) {
        scanf("%15s %20s", cmd, x);
        if (strcmp(cmd, "transfer") == 0) scanf("%20s", y);
        scanf("%lld", &amt);
        if (strcmp(cmd, "open") == 0) {
            strcpy(acc[count].id, x);
            acc[count++].bal = amt;
            continue;
        }
        struct Account *a = find(x), *b = strcmp(cmd, "transfer") == 0 ? find(y) : a;
        if (a == NULL || b == NULL) printf("no account\n");
        else if (strcmp(cmd, "deposit") == 0) a->bal += amt;
        else if (a->bal < amt) printf("insufficient\n");
        else {
            a->bal -= amt;
            if (b != a) b->bal += amt;
        }
    }
    for (int i = 0; i < count; i++) printf("%s %lld\n", acc[i].id, acc[i].bal);
    return 0;
}
