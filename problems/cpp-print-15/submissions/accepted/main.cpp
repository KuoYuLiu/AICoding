#include <iostream>
#include <string>
using namespace std;

int main() {
    string s;
    cin >> s;
    string out;
    int len = s.size();
    for (int i = 0; i < len; i++) {
        if (i > 0 && (len - i) % 3 == 0) out += ',';
        out += s[i];
    }
    cout << out << "\n";
    return 0;
}
