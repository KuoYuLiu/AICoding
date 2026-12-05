#include <stdio.h>

int main(void) {
    char op;
    long long amt, bal = 0, low = 0;
    int idx = 0, firstNeg = 0;
    while (scanf(" %c", &op) == 1 && op != 'e') {
        scanf("%lld", &amt);
        idx++;
        bal += op == '+' ? amt : -amt;
        if (bal < low) low = bal;
        if (bal < 0 && firstNeg == 0) firstNeg = idx;
    }
    printf("%lld\n%lld\n%d\n", bal, low, firstNeg);
    return 0;
}
