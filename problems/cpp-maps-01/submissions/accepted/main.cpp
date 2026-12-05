#include <iostream>
#include <string>
#include <algorithm>
#include <vector>
#include <map>
#include <set>
#include <sstream>
using namespace std;

int main() {
    int n, q;
    cin >> n;
    map<string, string> book;
    for (int i = 0; i < n; i++) {
        string name, phone;
        cin >> name >> phone;
        book[name] = phone;
    }
    cin >> q;
    while (q--) {
        string name;
        cin >> name;
        if (book.count(name)) cout << book[name] << "\n";
        else cout << "not found\n";
    }
    return 0;
}
