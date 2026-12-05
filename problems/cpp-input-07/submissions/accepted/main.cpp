#include <iostream>
#include <string>
using namespace std;

int main() {
    int n;
    string line;
    cin >> n;
    cin.ignore();
    getline(cin, line);
    for (int i = 0; i < n; i++) cout << line << "\n";
    return 0;
}
