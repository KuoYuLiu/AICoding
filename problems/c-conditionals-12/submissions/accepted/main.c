#include <stdio.h>

int main(void) {
    int hcm, w;
    scanf("%d %d", &hcm, &w);
    double h = hcm / 100.0;
    double bmi = w / (h * h);
    printf("%.1f\n", bmi);
    if (bmi < 18.5) printf("過輕\n");
    else if (bmi < 24) printf("正常\n");
    else if (bmi < 27) printf("過重\n");
    else printf("肥胖\n");
    return 0;
}
