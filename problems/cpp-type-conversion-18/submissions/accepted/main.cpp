#include <iostream>
#include <iomanip>
#include <string>
#include <cmath>
using namespace std;

int main() {
    long long t;
    cin >> t;
    long long days = t / 86400, rest = t % 86400;
    int year = 1970;
    auto leap = [](int y) { return (y % 4 == 0 && y % 100 != 0) || y % 400 == 0; };
    while (days >= (leap(year) ? 366 : 365)) {
        days -= leap(year) ? 366 : 365;
        year++;
    }
    int md[] = {31, 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31};
    if (leap(year)) md[1] = 29;
    int month = 0;
    while (days >= md[month]) days -= md[month++];
    cout << year << "-" << setfill('0') << setw(2) << month + 1 << "-" << setw(2) << days + 1 << " "
         << setw(2) << rest / 3600 << ":" << setw(2) << rest / 60 % 60 << ":" << setw(2) << rest % 60 << "\n";
    return 0;
}
