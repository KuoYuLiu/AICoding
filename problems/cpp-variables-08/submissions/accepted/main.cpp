#include <iostream>
#include <iomanip>
using namespace std;

int main() {
    double money, rate;
    int years;
    cin >> money >> rate >> years;
    cout << fixed << setprecision(2);
    for (int y = 1; y <= years; y++) {
        money = money * (1 + rate / 100);
        cout << money << "\n";
    }
    return 0;
}
