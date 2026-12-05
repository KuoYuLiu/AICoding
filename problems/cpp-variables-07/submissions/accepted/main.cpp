#include <iostream>
#include <iomanip>
#include <string>
using namespace std;

int main() {
    int a;
    double b;
    char c;
    string s;
    cin >> a >> b >> c >> s;
    cout << a + 1 << "\n" << fixed << setprecision(1) << b * 2 << "\n" << (char)(c + 1) << "\n" << s.size() << "\n";
    return 0;
}
