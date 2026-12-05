#include <iostream>
using namespace std;

int main() {
    long long total;
    cin >> total;
    long long days = total / 1440, hours = total % 1440 / 60, minutes = total % 60;
    cout << days << " " << hours << " " << minutes << "\n";
    return 0;
}
