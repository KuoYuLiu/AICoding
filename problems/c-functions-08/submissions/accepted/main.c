#include <stdio.h>

double bmi(double kg, double m) {
    return kg / (m * m);
}

const char *level(double b) {
    if (b < 18.5) return "under";
    if (b < 24) return "normal";
    if (b < 27) return "over";
    return "obese";
}

int main(void) {
    double h, w;
    scanf("%lf %lf", &h, &w);
    double b = bmi(w, h / 100);
    printf("%.1f %s\n", b, level(b));
    return 0;
}
