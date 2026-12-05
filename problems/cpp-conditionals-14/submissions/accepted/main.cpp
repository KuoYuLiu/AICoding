#include <iostream>
#include <iomanip>
#include <string>
#include <cmath>
#include <algorithm>
using namespace std;

int main() {
    int q;
    cin >> q;
    cout << fixed << setprecision(1);
    while (q--) {
        double h, w;
        int age;
        cin >> h >> w >> age;
        if (age < 18) {
            cout << "ask a doctor\n";
            continue;
        }
        double bmi = w / (h / 100 * h / 100);
        cout << bmi << "\n";
        if (bmi < 18.5) cout << "underweight\n";
        else if (bmi < 24) cout << "normal\n";
        else if (bmi < 27) cout << "overweight\n";
        else cout << "obese\n";
    }
    return 0;
}
