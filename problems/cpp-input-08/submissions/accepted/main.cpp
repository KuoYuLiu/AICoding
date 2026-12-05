#include <iostream>
#include <iomanip>
using namespace std;

int main() {
    int y, m, d;
    char s1, s2;
    cin >> y >> s1 >> m >> s2 >> d;
    cout << setfill('0') << setw(2) << d << "-" << setw(2) << m << "-" << y << "\n";
    return 0;
}
